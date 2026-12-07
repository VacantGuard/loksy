/** Placeholder amounts until real pricing is set. */
export const PRICING = {
  flatFeeLabel: "Virtual lock activation",
  flatFeeAmount: 149,
  flatFeeNote:
    "Placeholder — one-time fee to mint your first virtual lock at a Chicago address.",
  additionalBoxLabel: "Additional virtual lock",
  additionalBoxAmount: 5,
  additionalBoxNote:
    "One-time $5 fee each time you add another virtual lock you already own.",
  subscriptionLabel: "Loksy owner plan",
  subscriptionAmount: 29,
  subscriptionPeriod: "month" as const,
  subscriptionNote:
    "Placeholder — monthly plan for the owner terminal, live codes, and virtual keys.",
  currency: "USD",
} as const;

export type CheckoutKind = "activation" | "additional";

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: PRICING.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
