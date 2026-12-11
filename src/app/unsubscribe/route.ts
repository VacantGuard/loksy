import { unstable_rethrow } from "next/navigation";
import { recordEmailEvent } from "@/lib/email-events";
import { parseCid, parseStep, userAgentFrom } from "@/lib/email-link";

type PageStatus = "done" | "missing" | "error";

const COPY: Record<PageStatus, { title: string; body: string }> = {
  done: {
    title: "You're unsubscribed",
    body: "Loksy won't send you any more of these emails.",
  },
  missing: {
    title: "This unsubscribe link is incomplete",
    body: "The link is missing a contact id, so nothing was changed.",
  },
  error: {
    title: "We couldn't save that",
    body: "Please open the unsubscribe link again in a minute.",
  },
};

function pageHeaders(): Headers {
  const headers = new Headers();
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set(
    "Cache-Control",
    "private, no-store, no-cache, max-age=0, must-revalidate",
  );
  headers.set("CDN-Cache-Control", "no-store");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return headers;
}

function unsubscribeHtml(status: PageStatus): string {
  const copy = COPY[status];
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${copy.title} · Loksy</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;800&amp;display=swap" rel="stylesheet" />
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #0B1833;
      color: #0B1833;
      font-family: Montserrat, ui-sans-serif, system-ui, sans-serif;
      padding: 24px;
    }
    .card {
      width: min(100%, 26rem);
      background: #fff;
      border-radius: 20px;
      padding: 36px 28px 32px;
      text-align: center;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
    }
    img { width: 148px; height: auto; }
    h1 {
      font-size: 1.6rem;
      line-height: 1.2;
      font-weight: 800;
      letter-spacing: -0.03em;
      margin: 8px 0 10px;
    }
    p { margin: 0; color: #3a4d6b; line-height: 1.55; font-size: 1rem; }
    a {
      display: inline-block;
      margin-top: 22px;
      background: #FF6B00;
      color: #fff;
      text-decoration: none;
      font-weight: 700;
      padding: 12px 18px;
      border-radius: 999px;
    }
    a:focus-visible { outline: 3px solid #0B1833; outline-offset: 3px; }
  </style>
</head>
<body>
  <main class="card">
    <img src="/loksy-email-logo.png" alt="Loksy" width="148" height="148" />
    <h1>${copy.title}</h1>
    <p>${copy.body}</p>
    <a href="/">Back to Loksy</a>
  </main>
</body>
</html>`;
}

function htmlResponse(status: PageStatus, httpStatus: number): Response {
  return new Response(unsubscribeHtml(status), {
    status: httpStatus,
    headers: pageHeaders(),
  });
}

async function recordUnsubscribe(request: Request): Promise<PageStatus> {
  const url = new URL(request.url);
  const cid = parseCid(url.searchParams.get("cid"));
  if (!cid) return "missing";
  const saved = await recordEmailEvent({
    cid,
    type: "unsubscribe",
    step: parseStep(url.searchParams.get("s")),
    userAgent: userAgentFrom(request),
  });
  return saved ? "done" : "error";
}

/** GET /unsubscribe?cid=<opaque id>&s=<1-4 optional> — confirmation page. Records on load. */
export async function GET(request: Request) {
  const status = await recordUnsubscribe(request);
  return htmlResponse(status, status === "error" ? 500 : 200);
}

/**
 * POST /unsubscribe?cid=<opaque id>
 * RFC 8058 one-click. Pair with:
 * List-Unsubscribe: <https://getloksy.com/unsubscribe?cid=CID>
 * List-Unsubscribe-Post: List-Unsubscribe=One-Click
 */
export async function POST(request: Request) {
  try {
    await request.text();
  } catch (err) {
    unstable_rethrow(err);
  }
  const status = await recordUnsubscribe(request);
  if (status === "missing") {
    return new Response("Missing cid", {
      status: 400,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (status === "error") {
    return new Response("Unavailable", {
      status: 500,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return new Response("Unsubscribed", {
    status: 200,
    headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
  });
}
