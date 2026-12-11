import { NextResponse } from "next/server";
import { authorizeStats } from "@/lib/email-events";
import { getEmailStats } from "@/lib/email-stats";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/e/stats
 * Auth: Authorization: Bearer <EMAIL_STATS_KEY>, x-email-stats-key, or ?key=
 */
export async function GET(request: Request) {
  const auth = authorizeStats(request);
  if (auth === "unconfigured") {
    return NextResponse.json(
      { error: "EMAIL_STATS_KEY is not configured" },
      { status: 503, headers: NO_STORE },
    );
  }
  if (auth !== "ok") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE },
    );
  }

  const stats = await getEmailStats();
  if (!stats) {
    return NextResponse.json(
      { error: "Could not read email stats" },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json(stats, { headers: NO_STORE });
}
