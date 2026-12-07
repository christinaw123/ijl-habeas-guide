import { NextResponse } from "next/server";
import { supabase } from "@/server/supabase";
import type { PlaceResult } from "@/server/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const state = searchParams.get("state");
  const q = (searchParams.get("q") ?? "").slice(0, 100);

  if (!state || state.length > 100) return NextResponse.json([]);

  const { data, error } = await supabase
    .from("place_county")
    .select("place_display, county_code")
    .eq("state", state)
    // County rows (row_source "county-fallback" in the Sheet) are for mapping only, not for
    // the city dropdown. A NULL row_source (not loaded yet) still shows, so a load that
    // misses the column can't empty the dropdown.
    .or("row_source.is.null,row_source.neq.county-fallback")
    .ilike("place_display", `${q}%`)
    .order("place_display")
    .limit(50);

  if (error) {
    console.error("[api/places]", error);
    return NextResponse.json({ error: "Search unavailable" }, { status: 500 });
  }

  // Group by place_display so duplicate city names collapse into one entry
  // with all associated county codes.
  const grouped = new Map<string, string[]>();
  for (const row of data ?? []) {
    const codes = grouped.get(row.place_display) ?? [];
    codes.push(row.county_code);
    grouped.set(row.place_display, codes);
  }
  const result: PlaceResult[] = Array.from(grouped, ([place_display, county_codes]) => ({
    place_display,
    county_codes,
  }));

  return NextResponse.json(result);
}
