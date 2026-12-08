import { NextResponse } from "next/server";
import { suggestChicagoAddresses } from "@/lib/address-suggest";

/**
 * Public local address catalog for the homepage schedule form and owner
 * install/relocate flows. Suggestions are Chicagoland-only and never forwarded
 * to a third-party geocoder.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();

  if (q.length < 3) {
    return NextResponse.json({ suggestions: [] });
  }

  return NextResponse.json({ suggestions: suggestChicagoAddresses(q) });
}
