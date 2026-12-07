/** Placeholder amounts until real pricing is set. */
export const PRICING = {
  flatFeeLabel: "Install & setup",
  flatFeeAmount: 149,
  flatFeeNote: "Placeholder — one-time flat fee per lockbox install.",
  subscriptionLabel: "Loksy owner plan",
  subscriptionAmount: 29,
  subscriptionPeriod: "month" as const,
  subscriptionNote:
    "Placeholder — monthly subscription for owner terminal, codes, and service.",
  currency: "USD",
} as const;

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: PRICING.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
