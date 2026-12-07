/** Placeholder amounts until real pricing is set. */
export const PRICING = {
  flatFeeLabel: "Virtual lock activation",
  flatFeeAmount: 149,
  flatFeeNote:
    "Placeholder — one-time fee to mint your first virtual lock at a Chicago address.",
  additionalBoxLabel: "Additional virtual lock",
  additionalBoxAmount: 50,
  additionalBoxNote:
    "One-time $50 fee each time you buy another virtual lock for a new address.",
  subscriptionLabel: "Loksy owner membership",
  subscriptionAmount: 29,
  subscriptionPeriod: "month" as const,
  subscriptionNote:
    "Monthly membership for the owner terminal, live codes, virtual keys, and free lock relocations.",
  relocationBenefitLabel: "Free lock relocation",
  relocationBenefitNote:
    "Included with membership — move a lock you already own to a new Chicago address at no extra charge.",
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
