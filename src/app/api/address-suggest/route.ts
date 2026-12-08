import { NextResponse } from "next/server";
import {
  chicagoBiasedQuery,
  mapNominatimResults,
} from "@/lib/address-suggest";
import { findUserById } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET(request: Request) {
  const { userId } = await getSession();
  if (!userId || !(await findUserById(userId))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();

  if (q.length < 3) {
    return NextResponse.json({ suggestions: [] });
  }

  const biased = chicagoBiasedQuery(q);
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", biased);
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "6");
  url.searchParams.set("countrycodes", "us");
  // Rough Chicago metro viewbox: west,north,east,south
  url.searchParams.set("viewbox", "-88.05,42.10,-87.40,41.60");
  url.searchParams.set("bounded", "1");

  try {
    const res = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "Loksy/1.0 (install-address-autocomplete; https://loksy.example.com)",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { suggestions: [], error: `Geocoder unavailable (${res.status})` },
        { status: 502 },
      );
    }

    const data = (await res.json()) as unknown;
    const suggestions = mapNominatimResults(
      Array.isArray(data) ? data : [],
    );

    return NextResponse.json({ suggestions });
  } catch {
    return NextResponse.json(
      { suggestions: [], error: "Geocoder request failed" },
      { status: 502 },
    );
  }
}
