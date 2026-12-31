import "server-only";
import { supabase } from "./supabase";
import { STATE_ABBREVIATIONS } from "@/lib/constants/stateAbbreviations";
import { orderFacilities } from "./callOrder";
import { withFormLinks } from "./orgForms";
import { matchRank, nameIndex, parseQuery, type NameIndex } from "./placeMatch";
import type {
  Facility,
  FacilityDetails,
  FieldOffice,
  DistrictCourt,
  LocalOrg,
  PlaceResult,
  ResultsData,
  UnknownResultsData,
} from "./types";

// The Sheet of Record marks hold rooms with facility_kind = "Hold" (not type_grouped, which
// also tags staging sites like Alexandria and misses rooms set by hand). Hold rooms have no
// public number, so they're left out of the facility dropdown and the call list; the
// "Right after arrest" section names the county's picks from county_hold_rooms instead.
const NOT_HOLD_ROOM = 'facility_kind.is.null,facility_kind.neq."Hold"';

const FACILITY_COLUMNS =
  "facility_code, facility_display, address_standardized, city, state, zip, county_code, ICE_url, facility_url, display_telephone_number, flag_generic_fo_url, latitude, longitude";

// county_code is legal-but-unusable when blank or "{ST}_" with no county part
// (e.g. Guantánamo) — the contract requires omitting district info, not erroring.
function hasUsableCountyCode(countyCode: string | null): countyCode is string {
  return !!countyCode && !/^[^_]*_$/.test(countyCode);
}

export async function getFacilitiesByState(state: string): Promise<Facility[]> {
  // facilities_live.state is the abbreviation (e.g. "MA"); callers pass the full name
  // (StateCombobox / usStates.json), so this must go through STATE_ABBREVIATIONS.
  const stateAbbr = STATE_ABBREVIATIONS[state] ?? state;
  const { data, error } = await supabase
    .from("facilities_live")
    .select("facility_code, facility_display")
    .eq("state", stateAbbr)
    .or(NOT_HOLD_ROOM)
    .not("facility_code", "is", null)
    .not("facility_display", "is", null)
    .neq("facility_display", "")
    .order("facility_display");

  if (error) {
    console.error("getFacilitiesByState error:", error);
    return [];
  }
  if (!data) return [];

  return data
    .filter((row) => row.facility_code && row.facility_display?.trim())
    .map((row) => ({ id: row.facility_code, name: row.facility_display }));
}

// Run the standard field-office / district / orgs lookup for a known county_code.
async function lookupByCountyCode(countyCode: string) {
  const stateAbbr = countyCode.split("_")[0];
  const stateWideCoverageCode = `${stateAbbr}_All`;

  const [fieldOfficeResult, countyDistResult, stateDistResult, orgsResult] =
    await Promise.all([
      supabase
        .from("county_field_office")
        .select("field_offices(office_name, street_address, suite_floor, city, state, zip, phone)")
        .eq("county_code", countyCode)
        .limit(1),

      supabase
        .from("county_district")
        .select("district")
        .eq("county_code", countyCode)
        .limit(1),

      supabase
        .from("county_district")
        .select("district")
        .eq("county_code", stateWideCoverageCode)
        .limit(1),

      // No vetting filter here: the loader only writes orgs whose Sheet of Record
      // `render` is TRUE, so every row in local_orgs is cleared for the site.
      supabase
        .from("org_county_coverage")
        .select(
          "local_orgs(id, organization, org_type, email, phone, url, description, action_text, special_instructions, form_url, response_time, languages, address)"
        )
        .in("county_code", [countyCode, stateWideCoverageCode]),
    ]);

  const fieldOfficeRow = fieldOfficeResult.data?.[0];
  const fieldOffice =
    fieldOfficeRow?.field_offices
      ? (fieldOfficeRow.field_offices as unknown as FieldOffice)
      : null;

  // Prefer county-level district; fall back to state-wide entry
  const districtName =
    countyDistResult.data?.[0]?.district ??
    stateDistResult.data?.[0]?.district ??
    null;

  // Look up the district court address from us_districts_addresses
  let districtCourt: DistrictCourt | null = null;
  if (districtName) {
    const { data: dcData } = await supabase
      .from("us_districts_addresses")
      .select("display_name, display_address, main_url, telephone_number, website_url")
      .eq("display_name", districtName)
      .limit(1);
    districtCourt = (dcData?.[0] as DistrictCourt) ?? null;
  }

  const orgs: LocalOrg[] = [];
  const seenOrgIds = new Set<string>();
  for (const row of orgsResult.data ?? []) {
    if (!row.local_orgs) continue;
    const org = row.local_orgs as unknown as LocalOrg;
    if (!seenOrgIds.has(org.id)) {
      seenOrgIds.add(org.id);
      orgs.push(withFormLinks(org));
    }
  }

  return { fieldOffice, districtCourt, orgs };
}

export async function getResultsData(
  facilityCode: string
): Promise<ResultsData | null> {
  const { data: facilityRows, error: facilityErr } = await supabase
    .from("facilities_live")
    .select(FACILITY_COLUMNS)
    .eq("facility_code", facilityCode)
    .limit(1);

  if (facilityErr || !facilityRows || facilityRows.length === 0) return null;

  const facility = facilityRows[0] as FacilityDetails;

  // county_code missing or "{ST}_"-only (e.g. Guantánamo) — omit district info,
  // do not error, per the data contract's null-safe join rule.
  if (!hasUsableCountyCode(facility.county_code)) {
    return { facility, fieldOffice: null, districtCourt: null, orgs: [] };
  }

  const { fieldOffice, districtCourt, orgs } = await lookupByCountyCode(
    facility.county_code
  );
  return { facility, fieldOffice, districtCourt, orgs };
}

/** Hold rooms for the arrest county codes, in the Sheet's order (hold room 1 first). */
async function getHoldRooms(countyCodes: string[]): Promise<{ data: FacilityDetails[] }> {
  const { data: picks, error } = await supabase
    .from("county_hold_rooms")
    .select("hold_room_1_code, hold_room_2_code")
    .in("county_code", countyCodes);
  if (error) {
    console.error("[county_hold_rooms]", error);
    return { data: [] };
  }
  const codes = [
    ...new Set(
      (picks ?? []).flatMap((p) => [p.hold_room_1_code, p.hold_room_2_code]).filter((c): c is string => !!c)
    ),
  ];
  if (!codes.length) return { data: [] };
  const { data: rooms, error: roomError } = await supabase
    .from("facilities_live")
    .select(FACILITY_COLUMNS)
    .in("facility_code", codes)
    .not("facility_display", "is", null)
    .neq("facility_display", "");
  if (roomError) {
    console.error("[county_hold_rooms facilities]", roomError);
    return { data: [] };
  }
  const byCode = new Map((rooms as FacilityDetails[]).map((r) => [r.facility_code, r]));
  return { data: codes.map((c) => byCode.get(c)).filter((r): r is FacilityDetails => !!r) };
}

export async function getUnknownResultsData(
  state: string,
  countyCodes: string[] | null,
  city: string | null = null
): Promise<UnknownResultsData> {
  const stateAbbr = countyCodes?.length
    ? countyCodes[0].split("_")[0]
    : (STATE_ABBREVIATIONS[state] ?? null);

  const stateWideCode = stateAbbr ? `${stateAbbr}_All` : null;
  const orgCodes = [
    ...(countyCodes ?? []),
    ...(stateWideCode ? [stateWideCode] : []),
  ];

  const [cfoResult, arrestCoordsResult, orgResult, holdRoomResult, callOrderResult] = await Promise.all([
    countyCodes?.length
      ? supabase
          .from("county_field_office")
          .select(
            "field_office, field_offices(office_name, street_address, suite_floor, city, state, zip, phone)"
          )
          .in("county_code", countyCodes)
          .limit(1)
      : Promise.resolve({ data: [], error: null }),

    // The arrest city's own coordinates, to sort the facility list by proximity below.
    countyCodes?.length && city
      ? supabase
          .from("place_county")
          .select("latitude, longitude")
          .eq("place_display", city)
          .in("county_code", countyCodes)
      : Promise.resolve({ data: [], error: null }),

    orgCodes.length > 0
      ? supabase
          .from("org_county_coverage")
          .select("local_orgs(id, organization, org_type, email, phone, url, description, action_text, special_instructions, form_url, response_time, languages, address)")
          .in("county_code", orgCodes)
      : Promise.resolve({ data: [], error: null }),

    // The hold rooms most people arrested in this county go to first, named in the
    // "Right after arrest" section. Picked per county in the Sheet (locate_county tab,
    // loaded as county_hold_rooms); they can be outside the county.
    countyCodes?.length ? getHoldRooms(countyCodes) : Promise.resolve({ data: [], error: null }),

    // Precomputed call order for this arrest city (one row per field office the city spans),
    // built offline by the learned model. Missing row => distance sort (server/callOrder.ts).
    stateAbbr && city
      ? supabase
          .from("call_order")
          .select("field_office, facility_codes")
          .eq("state", stateAbbr)
          .eq("place_display", city)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const cfoRow = (
    cfoResult as {
      data: Array<{ field_office: string | null; field_offices: unknown }> | null;
    }
  ).data?.[0];
  // The ICE field office's whole area of responsibility (e.g. "Boston"), not just the
  // arrest county — a county can have zero facilities of its own while still being
  // covered by a field office that runs facilities elsewhere in its AOR.
  const fieldOfficeAor = cfoRow?.field_office ?? null;
  const fieldOffice = cfoRow?.field_offices
    ? (cfoRow.field_offices as unknown as FieldOffice)
    : null;

  const coordRows =
    (arrestCoordsResult as { data: Array<{ latitude: number | null; longitude: number | null }> | null })
      .data ?? [];
  const validCoords = coordRows.filter(
    (r): r is { latitude: number; longitude: number } => r.latitude != null && r.longitude != null
  );
  const arrestCoords = validCoords.length
    ? {
        lat: validCoords.reduce((sum, r) => sum + r.latitude, 0) / validCoords.length,
        lng: validCoords.reduce((sum, r) => sum + r.longitude, 0) / validCoords.length,
      }
    : null;

  const facQuery = fieldOfficeAor
    ? supabase
        .from("facilities_live")
        .select(FACILITY_COLUMNS)
        .eq("ice_field_office", fieldOfficeAor)
        .not("facility_display", "is", null)
        .neq("facility_display", "")
    : countyCodes?.length
      ? supabase
          .from("facilities_live")
          .select(FACILITY_COLUMNS)
          .in("county_code", countyCodes)
          .not("facility_display", "is", null)
          .neq("facility_display", "")
      : supabase
          .from("facilities_live")
          .select(FACILITY_COLUMNS)
          // facilities_live.state is the abbreviation (e.g. "MA"); flow.arrest.state is
          // the full name, so this must go through STATE_ABBREVIATIONS, not eq(state).
          .eq("state", stateAbbr ?? state)
          .not("facility_display", "is", null)
          .neq("facility_display", "");

  const callOrderRows =
    (callOrderResult as {
      data: Array<{ field_office: string; facility_codes: string[] | null }> | null;
      error: unknown;
    });
  if (callOrderResult.error) console.error("getUnknownResultsData call_order error:", callOrderResult.error);
  const callOrder = fieldOfficeAor
    ? (callOrderRows.data ?? []).find((r) => r.field_office === fieldOfficeAor)?.facility_codes ?? null
    : null;

  // The learned order can include facilities run by a neighbouring field office that people
  // arrested here are regularly sent to; fetch those too, alongside the field office's own list.
  const extraQuery = callOrder?.length
    ? supabase
        .from("facilities_live")
        .select(FACILITY_COLUMNS)
        .in("facility_code", callOrder)
        .not("facility_display", "is", null)
        .neq("facility_display", "")
        .or(NOT_HOLD_ROOM)
    : Promise.resolve({ data: [], error: null });

  const [facResult, extraResult] = await Promise.all([facQuery.or(NOT_HOLD_ROOM), extraQuery]);
  if (facResult.error) console.error("getUnknownResultsData facilities error:", facResult.error);
  if (extraResult.error) console.error("getUnknownResultsData call_order facilities error:", extraResult.error);

  const orgs: LocalOrg[] = [];
  const seenIds = new Set<string>();
  for (const row of (orgResult as { data: Array<{ local_orgs: unknown }> | null }).data ?? []) {
    if (!row.local_orgs) continue;
    const org = row.local_orgs as LocalOrg;
    if (!seenIds.has(org.id)) { seenIds.add(org.id); orgs.push(withFormLinks(org)); }
  }

  const byCode = new Map<string, FacilityDetails>();
  for (const f of [
    ...((facResult.data ?? []) as FacilityDetails[]),
    ...((extraResult.data ?? []) as FacilityDetails[]),
  ]) {
    byCode.set(f.facility_code, f);
  }

  const facilities = orderFacilities([...byCode.values()], callOrder, arrestCoords);
  const holdRooms = ((holdRoomResult as { data: FacilityDetails[] | null }).data ?? []);

  // noLocalArrests needs county-level ICE arrest counts that aren't in Supabase yet;
  // until they are, the "no local arrest records" box never shows.
  return { facilities, fieldOffice, orgs, holdRooms, noLocalArrests: false };
}

// ── City search (/api/places) ────────────────────────────────────────────────
// Each state's place names are read once and kept in memory for a few minutes,
// so the search can match names after normalising them (server/placeMatch.ts),
// which a database LIKE can't do. A place_county load shows up within
// PLACE_CACHE_MS.

const PLACE_CACHE_MS = 10 * 60 * 1000;
const PLACE_PAGE = 1000;
const PLACE_RESULT_LIMIT = 50;

type StatePlace = { place_display: string; county_codes: string[]; index: NameIndex };
const placeCache = new Map<string, { at: number; places: Promise<StatePlace[]> }>();

async function loadStatePlaces(state: string): Promise<StatePlace[]> {
  const rows: { place_display: string; county_code: string; row_source: string | null }[] = [];
  for (let from = 0; ; from += PLACE_PAGE) {
    const { data, error } = await supabase
      .from("place_county")
      .select("place_display, county_code, row_source")
      .eq("state", state)
      .order("id")
      .range(from, from + PLACE_PAGE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PLACE_PAGE) break;
  }

  // County rows ("Jackson County") exist for mapping, not as cities. Hide them
  // unless the county has no city of its own, so every county stays pickable.
  const countiesWithCities = new Set(
    rows.filter((r) => r.row_source !== "county-fallback").map((r) => r.county_code)
  );
  const grouped = new Map<string, string[]>();
  for (const row of rows) {
    if (row.row_source === "county-fallback" && countiesWithCities.has(row.county_code)) continue;
    // Group by place_display so a name in several counties is one entry.
    const codes = grouped.get(row.place_display) ?? [];
    if (!codes.includes(row.county_code)) codes.push(row.county_code);
    grouped.set(row.place_display, codes);
  }
  return Array.from(grouped, ([place_display, county_codes]) => ({
    place_display,
    county_codes,
    index: nameIndex(place_display),
  })).sort((a, b) => a.place_display.localeCompare(b.place_display));
}

function getStatePlaces(state: string): Promise<StatePlace[]> {
  const hit = placeCache.get(state);
  if (hit && Date.now() - hit.at < PLACE_CACHE_MS) return hit.places;
  const places = loadStatePlaces(state);
  placeCache.set(state, { at: Date.now(), places });
  // Don't keep a failed read: the next search tries again.
  places.catch(() => placeCache.delete(state));
  return places;
}

/**
 * Cities in a state matching what the user typed: names starting with it
 * first, then names with a later word starting with it, then names matching
 * only inside a "(County)" label, then names whose words all appear in a
 * longer query. Alphabetical within each group.
 */
export async function searchPlaces(state: string, query: string): Promise<PlaceResult[]> {
  const places = await getStatePlaces(state);
  const parsed = parseQuery(query);
  const byRank: PlaceResult[][] = [[], [], [], []];
  for (const p of places) {
    const rank = matchRank(p.index, parsed);
    if (rank === null) continue;
    byRank[rank].push({ place_display: p.place_display, county_codes: p.county_codes });
    if (byRank[0].length >= PLACE_RESULT_LIMIT) break;
  }
  return byRank.flat().slice(0, PLACE_RESULT_LIMIT);
}
