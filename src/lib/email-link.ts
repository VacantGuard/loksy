/** Pure helpers for drip tracking links. No I/O. */

export const FALLBACK_URL = "https://getloksy.com";

const ALLOWED_ORIGINS = new Set([
  "https://getloksy.com",
  "https://www.getloksy.com",
]);

/** 1x1 transparent GIF. */
export const TRANSPARENT_GIF = Uint8Array.from(
  Buffer.from(
    "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    "base64",
  ),
);

const CID_PATTERN = /^[A-Za-z0-9_-]{4,80}$/;

export function parseCid(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cid = raw.trim();
  return CID_PATTERN.test(cid) ? cid : null;
}

/** Drip step. Only 1–4 are valid. */
export function parseStep(raw: string | null | undefined): number | null {
  if (raw === "1" || raw === "2" || raw === "3" || raw === "4") {
    return Number(raw);
  }
  return null;
}

export function userAgentFrom(request: Request): string | null {
  const raw = request.headers.get("user-agent");
  if (!raw) return null;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 300);
  return cleaned || null;
}

/**
 * Allow only https://getloksy.com and https://www.getloksy.com.
 * Anything else, including other subdomains and credentialed URLs, becomes the homepage.
 */
export function safeLoksyUrl(raw: string | null | undefined): string {
  if (!raw) return FALLBACK_URL;
  const input = raw.trim();
  if (!input || input.length > 2048) return FALLBACK_URL;
  // Reject controls and backslashes before the URL parser rewrites them.
  if (/[\u0000-\u0020\u007F\\]/.test(input)) return FALLBACK_URL;

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return FALLBACK_URL;
  }

  if (url.protocol !== "https:") return FALLBACK_URL;
  if (url.username || url.password) return FALLBACK_URL;
  if (url.port && url.port !== "443") return FALLBACK_URL;
  if (!ALLOWED_ORIGINS.has(url.origin)) return FALLBACK_URL;

  return url.toString();
}

export function pixelHeaders(): Headers {
  const headers = new Headers();
  headers.set("Content-Type", "image/gif");
  headers.set("Content-Length", String(TRANSPARENT_GIF.byteLength));
  headers.set(
    "Cache-Control",
    "private, no-store, no-cache, max-age=0, must-revalidate",
  );
  headers.set("Pragma", "no-cache");
  headers.set("Expires", "0");
  headers.set("CDN-Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  return headers;
}

export function redirectHeaders(location: string): Headers {
  const headers = new Headers();
  headers.set("Location", location.replace(/[\r\n]/g, ""));
  headers.set(
    "Cache-Control",
    "private, no-store, no-cache, max-age=0, must-revalidate",
  );
  headers.set("Pragma", "no-cache");
  headers.set("Expires", "0");
  headers.set("CDN-Cache-Control", "no-store");
  return headers;
}
