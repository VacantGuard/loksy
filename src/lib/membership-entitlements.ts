import {
  currentBillingPeriodKey,
  getMembershipPlan,
  type MembershipPlan,
  type MembershipPlanId,
} from "./membership-plans";
import type { Lockbox, RelocationRedemption, User } from "./types";

export function ownerPlanId(user: User | undefined): MembershipPlanId {
  return user?.membershipPlanId ?? "starter";
}

export function ownerPlan(user: User | undefined): MembershipPlan {
  return getMembershipPlan(ownerPlanId(user));
}

/** Count locks that reserve a plan slot (paid + unpaid concurrent activations). */
export function countOwnerBoxes(
  boxes: Lockbox[],
  ownerId: string,
): number {
  return boxes.filter((b) => b.ownerId === ownerId).length;
}

export function canAddOwnerBox(input: {
  user: User | undefined;
  membershipActive: boolean;
  boxes: Lockbox[];
  ownerId: string;
}): { ok: true; plan: MembershipPlan; used: number } | { ok: false; error: string; plan: MembershipPlan; used: number } {
  const plan = ownerPlan(input.user);
  const used = countOwnerBoxes(input.boxes, input.ownerId);

  if (!input.membershipActive) {
    // First activation may still create a reserved lock before membership —
    // allow one reserved box without membership; further boxes need a plan.
    if (used >= 1) {
      return {
        ok: false,
        error:
          "Active membership is required to add another lockbox. Subscribe under Billing, then try again.",
        plan,
        used,
      };
    }
    return { ok: true, plan, used };
  }

  if (used >= plan.maxActiveBoxes) {
    return {
      ok: false,
      error: `${plan.name} includes up to ${plan.maxActiveBoxes} active lockbox${plan.maxActiveBoxes === 1 ? "" : "es"}. Upgrade your plan or remove a lock before adding another.`,
      plan,
      used,
    };
  }

  return { ok: true, plan, used };
}

export function relocationClaimedForBox(input: {
  redemptions: RelocationRedemption[];
  ownerId: string;
  lockboxId: string;
  periodKey?: string;
}): boolean {
  const periodKey = input.periodKey ?? currentBillingPeriodKey();
  return input.redemptions.some(
    (r) =>
      r.ownerId === input.ownerId &&
      r.lockboxId === input.lockboxId &&
      r.periodKey === periodKey &&
      r.status === "claimed",
  );
}

export function complimentaryRelocationAvailable(input: {
  redemptions: RelocationRedemption[];
  ownerId: string;
  lockboxId: string;
  periodKey?: string;
}): boolean {
  return !relocationClaimedForBox(input);
}
