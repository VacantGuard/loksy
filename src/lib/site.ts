export const SITE_NAME = "Loksy";
export const SITE_TAGLINE = "Chicago virtual locks";
export const SITE_DESCRIPTION =
  "Loksy virtual locks give Chicago owners digital key access at every address — mint codes, share virtual keys, and manage everything from one owner terminal.";

export const SITE_KEYWORDS = [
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
