/** Lockbox + install pricing. Owners pay market value for the lockbox. */
export const PRICING = {
  lockboxLabel: "Lockbox",
  lockboxAmount: 50,
  lockboxNote:
    "Market value for the lockbox — you pay for the unit itself.",
  installFeeLabel: "Install fee",
  installFeeAmount: 40,
  installFeeNote:
    "One-time fee to install a lockbox at your Chicago address.",
  /** @deprecated Prefer lockboxAmount + installFeeAmount */
  flatFeeLabel: "Lockbox + install",
  flatFeeAmount: 90,
  flatFeeNote:
    "$50 lockbox (market value) + $40 install — $90 total to get a lock live.",
  additionalBoxLabel: "New lockbox + install",
  additionalBoxAmount: 90,
  additionalBoxNote:
    "Same as a new lock: $50 for the lockbox at market value + $40 install ($90 total).",
  subscriptionLabel: "Loksy owner membership",
  subscriptionAmount: 29,
  subscriptionPeriod: "month" as const,
  subscriptionNote:
    "Monthly membership for the owner terminal, live codes, virtual keys, and free lock relocations.",
  relocationBenefitLabel: "Free lock relocation",
  relocationBenefitNote:
    "Included with membership — move a lockbox you already own to a new Chicago address at no extra charge.",
  currency: "USD",
} as const;

export type CheckoutKind = "activation" | "additional";

/** Total due for buying + installing a new lockbox. */
export function newLockTotal(): number {
  return PRICING.lockboxAmount + PRICING.installFeeAmount;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: PRICING.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
