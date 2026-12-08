export const SITE_NAME = "Loksy";
export const SITE_TAGLINE = "Chicago's #1 lockbox management";
export const SITE_DESCRIPTION =
  "Loksy is Chicago's #1 option for lockbox management. We install lockboxes so you don't have to — and manage them for you with live codes and virtual keys from one owner terminal.";

export const SITE_KEYWORDS = [
  "Chicago lockbox management",
  "lockbox install Chicago",
  "Chicago virtual lock",
  "virtual lockbox Chicago",
  "digital lock access Chicago",
  "virtual key codes",
  "property virtual lock",
  "landlord virtual lock Chicago",
  "Loksy",
];

/** Absolute site origin for sitemap, OG, and JSON-LD. */
export function getSiteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (production) return `https://${production.replace(/\/$/, "")}`;

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;

  // Grok Build / Cursor published apps
  const grokSlug = process.env.CURSOR_APP_SLUG?.trim() || process.env.GROK_APP_SLUG?.trim();
  if (grokSlug) return `https://${grokSlug}.apps.grok.bot`;

  if (process.env.NODE_ENV === "production") {
    return "https://loksy.apps.grok.bot";
  }

  return "http://localhost:3000";
}

export const BUSINESS = {
  name: SITE_NAME,
  legalName: "Loksy",
  description: SITE_DESCRIPTION,
  areaServed: "Chicago, IL",
  address: {
    addressLocality: "Chicago",
    addressRegion: "IL",
    addressCountry: "US",
  },
  serviceType: "Virtual lock access management",
} as const;
