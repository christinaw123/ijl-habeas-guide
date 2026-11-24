import { describe, expect, it } from "vitest";
import { GET as getPlaces } from "@/app/api/places/route";
import { GET as getUnknownResults } from "@/app/api/results/unknown/route";
import type { PlaceResult, UnknownResultsData } from "@/server/types";

// Scenario: the family enters the arrest state and city (Michigan / Detroit) and answers "No" to
// "Do you know where they're held?". The "facilities to call" list is the API's `facilities`
// array, rendered in the same order (UnknownResults does not re-sort it).
//
// Expected answer, from the Deportation Data Project records (data/parquets/_bt.duckdb, tables
// arr_q + loc_q). Detroit is Michigan's busiest arrest city (1,826 arrests, Oct 2022–Jul 2026).
// Of the 103 Detroit arrests booked in 2026Q3 (after the learned call order's 2026Q2 training
// cutoff, so held out), the share held at each facility was:
//   North Lake Correctional Facility (NRLKCMI)   85% at 6h, 85% at 24h, 85% at 72h
//   Calhoun County Correctional (CALHOMI)        11% / 11% / 12%
//   St. Clair County (STCLAMI)                    4% /  4% /  2%
// 2026Q2 shows the same pattern (190 of 238 at 6h in North Lake). North Lake is ~200 miles from
// Detroit, so the old distance-only sort put it below the top 12. Re-check this expectation
// whenever the call order is retrained.
const STATE = "Michigan";
const STATE_ABBR = "MI";
const CITY = "Detroit";
const MOST_LIKELY = { code: "NRLKCMI", name: "North Lake Correctional Facility" };

async function json<T>(res: Response): Promise<T> {
  expect(res.status).toBe(200);
  return (await res.json()) as T;
}

describe("unknown facility: arrested in Detroit, MI", () => {
  it("puts the facility most Detroit arrestees are held in first on the call list", async () => {
    // Resolve the city the way CityCombobox does: /api/places, then pick the exact match.
    const places = await json<PlaceResult[]>(
      await getPlaces(new Request(`http://test/api/places?state=${STATE_ABBR}&q=${CITY}`))
    );
    const detroit = places.find((p) => p.place_display === CITY);
    expect(detroit, `"${CITY}" missing from /api/places`).toBeDefined();

    const params = new URLSearchParams({
      state: STATE,
      countyCodes: detroit!.county_codes.join(","),
      city: CITY,
    });
    const { facilities } = await json<UnknownResultsData>(
      await getUnknownResults(new Request(`http://test/api/results/unknown?${params}`))
    );

    const top5 = facilities
      .slice(0, 5)
      .map((f, i) => `${i + 1}. ${f.facility_display} (${f.facility_code})`)
      .join("\n");
    expect(facilities.length, "call list is empty").toBeGreaterThan(0);
    expect(
      facilities[0].facility_code,
      `expected ${MOST_LIKELY.name} first; call list starts:\n${top5}`
    ).toBe(MOST_LIKELY.code);
  });
});
