import { describe, expect, it } from "vitest";
import { GET as getPlaces } from "@/app/api/places/route";
import { GET as getUnknownResults } from "@/app/api/results/unknown/route";
import type { PlaceResult, UnknownResultsData } from "@/server/types";

// Scenario: the family enters the arrest state and city (Michigan / Detroit) and answers "No" to
// "Do you know where they're held?". The "facilities to call" list is the API's `facilities`
// array, rendered in the same order (UnknownResults does not re-sort it).
//
// Expected answer, from the Deportation Data Project release 539c44a (arrests joined to Detroit
// by census place code 2622000; stints from data/parquets/_bt.duckdb), via data/train_call_sort.py.
// Detroit had 1,223 arrests in the 12 months to Aug 5, 2026. Of the 230 Detroit arrests from
// May 5 to Aug 2, 2026 held in a ranked facility (the trainer's held-out backtest window), the
// share held at each facility was:
//   North Lake Correctional Facility (NRLKCMI)   79% at 6h, 80% at 24h, 80% at 72h
//   Calhoun County Correctional (CALHOMI)        17% / 17% / 17%
//   St. Clair County (STCLAMI)                    4% /  4% /  3%
// North Lake is ~175 miles from Detroit, so the old distance-only sort put it 9th. Re-check this
// expectation whenever the call order is retrained.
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
