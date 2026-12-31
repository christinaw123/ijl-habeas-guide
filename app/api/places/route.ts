import { NextResponse } from "next/server";
import { searchPlaces } from "@/server/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const state = searchParams.get("state");
  const q = (searchParams.get("q") ?? "").slice(0, 100);

  if (!state || state.length > 100) return NextResponse.json([]);

  try {
    return NextResponse.json(await searchPlaces(state, q));
  } catch (error) {
    console.error("[api/places]", error);
    return NextResponse.json({ error: "Search unavailable" }, { status: 500 });
  }
}
