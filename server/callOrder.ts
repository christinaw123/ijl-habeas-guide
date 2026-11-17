import { haversineDistanceMiles } from "./geo";
import type { FacilityDetails } from "./types";

// Learned call order first (when the arrest city has one in `call_order`); everything not in it
// follows, sorted by proximity to the arrest city (facilities missing coordinates last), or
// alphabetically when there are no arrest coords. With no call order this is exactly the
// previous distance-only sort. Pure (no Supabase) so it can be checked against the Python export.
export function orderFacilities(
  facilities: FacilityDetails[],
  callOrder: string[] | null,
  arrestCoords: { lat: number; lng: number } | null
): FacilityDetails[] {
  const rank = new Map((callOrder ?? []).map((code, i) => [code, i]));
  const dist = (f: FacilityDetails) =>
    arrestCoords && f.latitude != null && f.longitude != null
      ? haversineDistanceMiles(arrestCoords.lat, arrestCoords.lng, f.latitude, f.longitude)
      : Infinity;

  return [...facilities].sort((a, b) => {
    const ra = rank.get(a.facility_code) ?? Infinity;
    const rb = rank.get(b.facility_code) ?? Infinity;
    if (ra !== rb) return ra - rb;
    if (arrestCoords) {
      const da = dist(a);
      const db = dist(b);
      if (da !== db) return da - db;
    }
    return a.facility_display.localeCompare(b.facility_display);
  });
}
