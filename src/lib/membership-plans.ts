/** Single server-side membership plan catalog (amounts in USD cents). */

export const MEMBERSHIP_PLAN_IDS = [
  "starter",
  "professional",
  "business",
] as const;

export type MembershipPlanId = (typeof MEMBERSHIP_PLAN_IDS)[number];

export type MembershipPlan = {
  id: MembershipPlanId;
  name: string;
  /** Monthly price in USD cents. */
  amountCents: number;
  /** Dollars for display / legacy amount fields. */
  amount: number;
  maxActiveBoxes: number;
  /** Complimentary relocations allowed per active box per billing month. */
  relocationsPerBoxPerMonth: number;
  audience: string;
  summary: string;
};

export const MEMBERSHIP_PLANS: Record<MembershipPlanId, MembershipPlan> = {
  starter: {
    id: "starter",
    name: "Starter",
    amountCents: 1000,
    amount: 10,
    maxActiveBoxes: 1,
    relocationsPerBoxPerMonth: 1,
    audience: "Individual owners",
    summary: "One active lockbox with owner-terminal access.",
  },
  professional: {
    id: "professional",
    name: "Professional",
    amountCents: 3900,
    amount: 39,
    maxActiveBoxes: 5,
    relocationsPerBoxPerMonth: 1,
    audience: "Agents and investors",
    summary: "Up to five active lockboxes for growing portfolios.",
  },
  business: {
    id: "business",
    name: "Business",
    amountCents: 9900,
    amount: 99,
    maxActiveBoxes: 15,
    relocationsPerBoxPerMonth: 1,
    audience: "Property management companies",
    summary: "Up to fifteen active lockboxes for multi-unit ops.",
  },
};

export const MEMBERSHIP_PLAN_LIST: MembershipPlan[] = MEMBERSHIP_PLAN_IDS.map(
  (id) => MEMBERSHIP_PLANS[id],
);

export const DEFAULT_MEMBERSHIP_PLAN_ID: MembershipPlanId = "starter";

export function isMembershipPlanId(value: string): value is MembershipPlanId {
  return (MEMBERSHIP_PLAN_IDS as readonly string[]).includes(value);
}

export function parseMembershipPlanId(
  raw: string | null | undefined,
): MembershipPlanId | null {
  const id = String(raw || "")
    .trim()
    .toLowerCase();
  return isMembershipPlanId(id) ? id : null;
}

export function getMembershipPlan(
  id: MembershipPlanId | null | undefined,
): MembershipPlan {
  if (id && MEMBERSHIP_PLANS[id]) return MEMBERSHIP_PLANS[id];
  return MEMBERSHIP_PLANS[DEFAULT_MEMBERSHIP_PLAN_ID];
}

/** Rank for upgrade/downgrade checks (higher = more boxes / $). */
export function membershipPlanRank(id: MembershipPlanId): number {
  return MEMBERSHIP_PLAN_IDS.indexOf(id);
}

export function isMembershipUpgrade(
  from: MembershipPlanId,
  to: MembershipPlanId,
): boolean {
  return membershipPlanRank(to) > membershipPlanRank(from);
}

export function upgradePlansFrom(
  current: MembershipPlanId,
): MembershipPlan[] {
  const rank = membershipPlanRank(current);
  return MEMBERSHIP_PLAN_LIST.filter(
    (plan) => membershipPlanRank(plan.id) > rank,
  );
}

/** Calendar-month billing period key until Stripe period dates are wired. */
export function currentBillingPeriodKey(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function maxMonthlyRelocations(plan: MembershipPlan): number {
  return plan.maxActiveBoxes * plan.relocationsPerBoxPerMonth;
}
