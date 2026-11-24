// Map Supabase rows to the view-model types the tabs render.
import type { FacilityDetails } from "@/server/types";
import { primaryFacilityUrl } from "@/lib/utils";
import type { Facility } from "./types";

export function toFacility(f: FacilityDetails): Facility {
  const lines: string[] = [];
  if (f.address_standardized) lines.push(f.address_standardized);
  lines.push(`${f.city}, ${f.state} ${f.zip}`.trim());
  const phoneRaw = f.display_telephone_number?.replace(/\D/g, "") || undefined;
  const url = primaryFacilityUrl(f) ?? undefined;
  return {
    id: f.facility_code,
    name: f.facility_display,
    address: lines,
    phone: phoneRaw,
    phoneDisplay: f.display_telephone_number ?? undefined,
    url,
    urlDisplay: url?.replace(/^https?:\/\//, "").replace(/\/$/, "") ?? undefined,
  };
}

