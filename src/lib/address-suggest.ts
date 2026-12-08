export type AddressSuggestion = {
  id: string;
  label: string;
  addressLine1: string;
  city: string;
  state: string;
  zip: string;
};

/** Local Chicago catalog — no third-party geocoder; queries stay on-server. */
const CHICAGO_ADDRESSES: Omit<AddressSuggestion, "id" | "label">[] = [
  // Demo / sample properties used across marketing + seed data
  { addressLine1: "2140 N Halsted St", city: "Chicago", state: "IL", zip: "60614" },
  { addressLine1: "1569 N Milwaukee Ave", city: "Chicago", state: "IL", zip: "60622" },
  { addressLine1: "2048 N Halsted St", city: "Chicago", state: "IL", zip: "60614" },
  { addressLine1: "1438 W Division St", city: "Chicago", state: "IL", zip: "60642" },
  { addressLine1: "233 S Wacker Dr", city: "Chicago", state: "IL", zip: "60606" },
  { addressLine1: "875 N Michigan Ave", city: "Chicago", state: "IL", zip: "60611" },
  { addressLine1: "600 E Grand Ave", city: "Chicago", state: "IL", zip: "60611" },
  { addressLine1: "121 N LaSalle St", city: "Chicago", state: "IL", zip: "60602" },
  { addressLine1: "201 E Randolph St", city: "Chicago", state: "IL", zip: "60602" },
  { addressLine1: "1600 W Fullerton Ave", city: "Chicago", state: "IL", zip: "60614" },
  { addressLine1: "3200 N Broadway", city: "Chicago", state: "IL", zip: "60657" },
  { addressLine1: "1000 W North Ave", city: "Chicago", state: "IL", zip: "60642" },
  { addressLine1: "2200 N Lincoln Ave", city: "Chicago", state: "IL", zip: "60614" },
  { addressLine1: "1500 N Milwaukee Ave", city: "Chicago", state: "IL", zip: "60622" },
  { addressLine1: "3100 N Clark St", city: "Chicago", state: "IL", zip: "60657" },
  { addressLine1: "400 S State St", city: "Chicago", state: "IL", zip: "60605" },
  { addressLine1: "900 W Randolph St", city: "Chicago", state: "IL", zip: "60607" },
  { addressLine1: "1800 S Michigan Ave", city: "Chicago", state: "IL", zip: "60616" },
  { addressLine1: "2400 W Madison St", city: "Chicago", state: "IL", zip: "60612" },
  { addressLine1: "5000 S Lake Park Ave", city: "Chicago", state: "IL", zip: "60615" },
  { addressLine1: "7000 N Western Ave", city: "Chicago", state: "IL", zip: "60645" },
  { addressLine1: "3500 W Belmont Ave", city: "Chicago", state: "IL", zip: "60618" },
];

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Match local Chicago addresses only — never forwards queries off-box. */
export function suggestChicagoAddresses(raw: string): AddressSuggestion[] {
  const q = normalize(raw);
  if (q.length < 2) return [];

  const tokens = q.split(" ").filter(Boolean);
  const out: AddressSuggestion[] = [];

  for (const row of CHICAGO_ADDRESSES) {
    const hay = normalize(
      `${row.addressLine1} ${row.city} ${row.state} ${row.zip}`,
    );
    if (!tokens.every((token) => hay.includes(token))) continue;

    out.push({
      id: `${row.addressLine1}-${row.zip}`,
      label: `${row.addressLine1}, ${row.city}, ${row.state} ${row.zip}`,
      ...row,
    });
    if (out.length >= 6) break;
  }

  return out;
}
