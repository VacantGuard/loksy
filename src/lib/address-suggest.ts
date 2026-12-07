export type AddressSuggestion = {
  id: string;
  label: string;
  addressLine1: string;
  city: string;
  state: string;
  zip: string;
};

type NominatimResult = {
  place_id?: number | string;
  display_name?: string;
  address?: {
    house_number?: string;
    road?: string;
    pedestrian?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    suburb?: string;
    county?: string;
    state?: string;
    postcode?: string;
    country_code?: string;
  };
};

const STATE_ABBR: Record<string, string> = {
  illinois: "IL",
  il: "IL",
};

const CHICAGO_ZIP = /^606\d{2}$/;

function normalizeState(raw?: string): string {
  if (!raw) return "IL";
  const key = raw.trim().toLowerCase();
  return STATE_ABBR[key] || (raw.length === 2 ? raw.toUpperCase() : "IL");
}

function normalizeCity(address: NonNullable<NominatimResult["address"]>): string {
  const zip = (address.postcode || "").split(";")[0]?.trim() || "";
  if (CHICAGO_ZIP.test(zip)) return "Chicago";

  const candidates = [
    address.city,
    address.town,
    address.village,
    address.suburb,
    address.municipality,
  ]
    .map((v) => (v || "").trim())
    .filter(Boolean);

  for (const value of candidates) {
    if (/chicago/i.test(value) && !/township/i.test(value)) {
      return "Chicago";
    }
  }

  const first = candidates.find((v) => !/township/i.test(v));
  return first || "Chicago";
}

function streetLine(address: NonNullable<NominatimResult["address"]>): string | null {
  const number = (address.house_number || "").trim();
  const road = (address.road || address.pedestrian || "").trim();
  if (number && road) return `${number} ${road}`;
  if (road) return road;
  return null;
}

export function mapNominatimResults(
  results: NominatimResult[],
): AddressSuggestion[] {
  const seen = new Set<string>();
  const out: AddressSuggestion[] = [];

  for (const result of results) {
    const address = result.address;
    if (!address) continue;
    if (
      address.country_code &&
      address.country_code.toLowerCase() !== "us"
    ) {
      continue;
    }

    const addressLine1 = streetLine(address);
    const zip = (address.postcode || "").split(";")[0]?.trim() || "";
    if (!addressLine1 || !zip) continue;

    // Prefer Illinois / Chicago metro for Loksy's service area.
    const state = normalizeState(address.state);
    if (state !== "IL") continue;

    const city = normalizeCity(address);
    const id = String(result.place_id || `${addressLine1}-${zip}`);
    const key = `${addressLine1}|${zip}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    out.push({
      id,
      label: `${addressLine1}, ${city}, ${state} ${zip}`,
      addressLine1,
      city,
      state,
      zip,
    });
  }

  return out;
}

/** Bias free-text queries toward Chicago without duplicating the city. */
export function chicagoBiasedQuery(raw: string): string {
  const q = raw.trim();
  if (!q) return "";
  if (/chicago/i.test(q) || /,\s*il\b/i.test(q)) return q;
  return `${q}, Chicago, IL`;
}
