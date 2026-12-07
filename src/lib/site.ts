export const SITE_NAME = "Loksy";
export const SITE_TAGLINE = "Chicago lockbox supply & install";
export const SITE_DESCRIPTION =
  "Loksy supplies and installs lockboxes anywhere in Chicago for individuals and businesses. Schedule an install, then manage status, access codes, and service from one owner terminal.";

export const SITE_KEYWORDS = [
  "Chicago lockbox",
  "lockbox install Chicago",
  "lockbox installation",
  "key lockbox Chicago",
  "property lockbox",
  "lockbox supply and install",
  "Chicago key safe install",
  "landlord lockbox Chicago",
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
  serviceType: "Lockbox supply and installation",
} as const;
