import { recordEmailEvent } from "@/lib/email-events";
import {
  parseCid,
  parseStep,
  redirectHeaders,
  safeLoksyUrl,
  userAgentFrom,
} from "@/lib/email-link";

/**
 * GET /api/e/c?cid=<opaque id>&s=<1-4>&u=<encoded https URL>
 * Records the click, then 302s to a getloksy.com URL (or the homepage).
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const destination = safeLoksyUrl(url.searchParams.get("u"));
  const cid = parseCid(url.searchParams.get("cid"));
  const step = parseStep(url.searchParams.get("s"));

  if (cid && step) {
    await recordEmailEvent({
      cid,
      type: "click",
      step,
      userAgent: userAgentFrom(request),
    });
  }

  return new Response(null, {
    status: 302,
    headers: redirectHeaders(destination),
  });
}
