/** Default lockbox + install pricing. Admin can override amounts in settings. */
export const PRICING = {
  lockboxLabel: "Lockbox",
  lockboxAmount: 50,
  lockboxNote:
    "Market value for the lockbox — you pay for the unit itself.",
  installFeeLabel: "Install fee",
  installFeeAmount: 40,
  installFeeNote:
    "One-time fee to install a lockbox at your address.",
  /** @deprecated Prefer lockboxAmount + installFeeAmount */
  flatFeeLabel: "Lockbox + install",
  flatFeeAmount: 90,
  flatFeeNote:
    "$50 lockbox (market value) + $40 install — $90 total to get a lock live.",
  additionalBoxLabel: "New lockbox + install",
  additionalBoxAmount: 90,
  additionalBoxNote:
    "Same as a new lock: $50 for the lockbox at market value + $40 install ($90 total).",
  conversionFeeLabel: "Convert owned lockbox",
  conversionFeeAmount: 5,
  conversionFeeNote:
    "$5 to bring a lockbox you already own onto Loksy as a virtual lock. With membership: $5 only. Without membership: $5 + $40 install.",
  subscriptionLabel: "Loksy owner membership",
  /** Starter tier — memberships start at this amount. */
  subscriptionAmount: 10,
  subscriptionPeriod: "month" as const,
  subscriptionNote:
    "Memberships starting at $10/month per owner account. Every active lockbox includes one complimentary relocation per month. Hardware and install are separate.",
  relocationBenefitLabel: "Complimentary relocation",
  relocationBenefitNote:
    "1 complimentary relocation per active lockbox per billing month with an active membership. Service-area restrictions apply.",
  currency: "USD",
} as const;

export type LivePricing = Omit<
  { -readonly [K in keyof typeof PRICING]: (typeof PRICING)[K] },
  | "lockboxAmount"
  | "installFeeAmount"
  | "conversionFeeAmount"
  | "subscriptionAmount"
  | "flatFeeAmount"
  | "additionalBoxAmount"
> & {
  lockboxAmount: number;
  installFeeAmount: number;
  conversionFeeAmount: number;
  subscriptionAmount: number;
  flatFeeAmount: number;
  additionalBoxAmount: number;
};

export type CheckoutKind = "activation" | "additional" | "convert";

/** Total due for buying + installing a new lockbox. */
export function newLockTotal(
  pricing: Pick<LivePricing, "lockboxAmount" | "installFeeAmount"> = PRICING,
): number {
  return pricing.lockboxAmount + pricing.installFeeAmount;
}

/** Convert an owner-supplied lockbox into a Loksy virtual lock. */
export function convertLockTotal(
  hasMembership: boolean,
  pricing: Pick<
    LivePricing,
    "conversionFeeAmount" | "installFeeAmount"
  > = PRICING,
): number {
  return hasMembership
    ? pricing.conversionFeeAmount
    : pricing.conversionFeeAmount + pricing.installFeeAmount;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: PRICING.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
