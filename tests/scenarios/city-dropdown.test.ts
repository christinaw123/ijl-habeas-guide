import { describe, expect, it } from "vitest";
import { GET as getPlaces } from "@/app/api/places/route";
import { supabase } from "@/server/supabase";
import { STATE_ABBREVIATIONS } from "@/lib/constants/stateAbbreviations";
import US_STATES from "@/lib/constants/usStates.json";
import type { PlaceResult } from "@/server/types";

// The city dropdown (CityCombobox -> /api/places) must list cities and towns, never the
// county rows that place_county also holds for mapping. Those rows are marked
// row_source = "county-fallback" in the Sheet of Record's place_county tab, and the route skips
// them. These tests guard both halves: the route's filter, and the data load that has to carry
// row_source into Supabase (a load that drops the column brings every county name back).

async function search(stateAbbr: string, q: string): Promise<PlaceResult[]> {
  const res = await getPlaces(
    new Request(`http://test/api/places?state=${stateAbbr}&q=${encodeURIComponent(q)}`)
  );
  expect(res.status).toBe(200);
  return (await res.json()) as PlaceResult[];
}

const names = (places: PlaceResult[]) => places.map((p) => p.place_display);

describe("city dropdown: counties are not offered as cities", () => {
  it("every place_county row has a row_source (the loader carried the column)", async () => {
    const { count, error } = await supabase
      .from("place_county")
      .select("id", { count: "exact", head: true })
      .is("row_source", null);
    expect(error).toBeNull();
    expect(count, "rows with no row_source would show county names in the dropdown").toBe(0);
  });

  it.each([
    ["AR", "Jackson", "Jackson County", "Jacksonville"],
    ["IL", "Ad", "Adams County", "Addison"],
    ["CA", "Los Angeles", "Los Angeles County", "Los Angeles"],
  ])("%s: typing %j shows real places but not %j", async (state, q, county, city) => {
    const found = names(await search(state, q));
    expect(found).not.toContain(county);
    expect(found).toContain(city);
  });

  it("no county-fallback name shows up in a sample of searches", async () => {
    // Pull some county-fallback names straight from the table and search for each.
    const { data, error } = await supabase
      .from("place_county")
      .select("place_display, state")
      .eq("row_source", "county-fallback")
      .in("state", ["TX", "GA", "NY", "MI", "WA"])
      .limit(25);
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    for (const row of data!) {
      const found = names(await search(row.state, row.place_display));
      expect(found, `${row.state}: "${row.place_display}" is a county row`).not.toContain(
        row.place_display
      );
    }
  });
});

describe("city dropdown: real cities still resolve", () => {
  it.each([
    ["MI", "Detroit"],
    ["HI", "Honolulu"],
    ["NY", "New York"],
    ["TX", "Houston"],
  ])("%s: %s is offered with its county codes", async (state, city) => {
    const hit = (await search(state, city)).find((p) => p.place_display === city);
    expect(hit, `"${city}" missing from the ${state} dropdown`).toBeDefined();
    expect(hit!.county_codes.length).toBeGreaterThan(0);
    for (const code of hit!.county_codes) expect(code.startsWith(`${state}_`)).toBe(true);
  });

  it("every state offers at least one city", async () => {
    const empty: string[] = [];
    for (const name of US_STATES as string[]) {
      const abbr = STATE_ABBREVIATIONS[name];
      if ((await search(abbr, "")).length === 0) empty.push(name);
    }
    expect(empty, "states with an empty city dropdown").toEqual([]);
  });

  // Known gap: until the Dec 1 Sheet of Record is loaded, 67 counties (e.g. Maui, Kauai and
  // Hawaii County in HI) have only a county-fallback row, so nothing in them can be picked.
  // The Dec 1 place_county tab gives every county at least one real place. Un-skip after that load.
  it.skip("every county has at least one pickable place (un-skip after the Dec 1 load)", async () => {
    const all: { county_code: string; row_source: string | null }[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase
        .from("place_county")
        .select("county_code, row_source")
        .order("id")
        .range(from, from + 999);
      expect(error).toBeNull();
      all.push(...data!);
      if (data!.length < 1000) break;
    }
    const pickable = new Set(
      all.filter((r) => r.row_source !== "county-fallback").map((r) => r.county_code)
    );
    const orphaned = [...new Set(all.map((r) => r.county_code))].filter((c) => !pickable.has(c));
    expect(orphaned, "counties with no city or town to pick").toEqual([]);
  });
});
