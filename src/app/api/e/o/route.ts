import { parseCid, parseStep, pixelHeaders, TRANSPARENT_GIF, userAgentFrom } from "@/lib/email-link";
import { recordEmailEvent } from "@/lib/email-events";

/** GET /api/e/o?cid=<opaque id>&s=<1-4> — open pixel. Always returns a GIF. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const cid = parseCid(url.searchParams.get("cid"));
  const step = parseStep(url.searchParams.get("s"));

  if (cid && step) {
    await recordEmailEvent({
      cid,
      type: "open",
      step,
      userAgent: userAgentFrom(request),
    });
  }

  return new Response(TRANSPARENT_GIF, { status: 200, headers: pixelHeaders() });
}
