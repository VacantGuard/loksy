import { NextResponse } from "next/server";
import { suggestChicagoAddresses } from "@/lib/address-suggest";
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

  // Local catalog only — do not forward address queries to third parties.
  return NextResponse.json({ suggestions: suggestChicagoAddresses(q) });
}
