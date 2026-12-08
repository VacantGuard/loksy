export const SITE_NAME = "Loksy";
export const SITE_TAGLINE = "Lockbox install, relocate & management";
export const SITE_DESCRIPTION =
  "Loksy installs, relocates, and manages lockboxes across Chicagoland — Cook, DuPage, Lake, Will, and Kane counties — so you don’t have to. Live codes and virtual keys live in one owner terminal.";

/** Counties we serve (Chicagoland + suburbs). */
export const SERVICE_COUNTIES = [
  "Cook",
  "DuPage",
  "Lake",
  "Will",
  "Kane",
] as const;

export const SERVICE_AREA_SHORT = "Chicagoland";
export const SERVICE_AREA_LABEL = `${SERVICE_AREA_SHORT} · ${SERVICE_COUNTIES.join(", ")} Counties`;

export const SITE_KEYWORDS = [
  "Chicagoland lockbox management",
  "lockbox install Chicago suburbs",
  "Cook County lockbox",
  "DuPage County lockbox",
  "Lake County IL lockbox",
  "Will County lockbox",
  "Kane County lockbox",
  "virtual lockbox Chicagoland",
  "digital lock access",
  "virtual key codes",
  "property virtual lock",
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
  areaServed: SERVICE_AREA_LABEL,
  address: {
    addressLocality: "Chicago",
    addressRegion: "IL",
    addressCountry: "US",
  },
  serviceType: "Virtual lock access management",
} as const;
