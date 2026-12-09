"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireOwnerForAction } from "@/lib/auth";
import {
  getLivePricing,
  getOwnerMembership,
  ownerHasMembership,
  recordCheckoutPayment,
  recordMembershipCycle,
  setOwnerMembership,
} from "@/lib/db";
import {
  cancelMembershipSubscription,
  createMembershipCheckoutSession,
  resumeMembershipSubscription,
  upgradeMembershipSubscription,
} from "@/lib/integrations/membership";
import { createOwnerCheckoutSession } from "@/lib/integrations/payments";
import {
  DEFAULT_MEMBERSHIP_PLAN_ID,
  getMembershipPlan,
  isMembershipUpgrade,
  parseMembershipPlanId,
} from "@/lib/membership-plans";
import {
  convertLockTotal,
  formatMoney,
  newLockTotal,
  type CheckoutKind,
} from "@/lib/pricing";

export type BillingActionState = {
  error?: string;
  sample?: boolean;
  ok?: string;
};

function parseCheckoutKind(raw: string): CheckoutKind {
  if (raw === "additional") return "additional";
  if (raw === "convert") return "convert";
  return "activation";
}

export async function startCheckout(
  _prev: BillingActionState,
  formData: FormData,
): Promise<BillingActionState> {
  const owner = await requireOwnerForAction();
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") || "http";
  const origin = host ? `${proto}://${host}` : "http://localhost:3000";

  const kind = parseCheckoutKind(String(formData.get("checkoutKind") || "activation"));
  const lockboxId = String(formData.get("lockboxId") || "").trim() || undefined;
  const hasMembership = await ownerHasMembership(owner.id);
  const pricing = await getLivePricing();
  const membershipPlanId =
    parseMembershipPlanId(String(formData.get("membershipPlanId") || "")) ||
    DEFAULT_MEMBERSHIP_PLAN_ID;
  const plan = getMembershipPlan(membershipPlanId);
  const includeMembership =
    kind === "activation" &&
    !hasMembership &&
    String(formData.get("includeMembership") || "") === "1";

  const successParams = new URLSearchParams({ paid: "1" });
  if (kind === "additional" || kind === "convert") {
    successParams.set("fee", kind);
  }
  if (lockboxId) successParams.set("box", lockboxId);
  // Stripe replaces this placeholder so we can fulfill without waiting on webhooks.
  successParams.set("session_id", "{CHECKOUT_SESSION_ID}");

  const cancelParams = new URLSearchParams({ canceled: "1" });
  if (kind === "additional") cancelParams.set("purchase", "additional");
  else if (kind === "convert") cancelParams.set("purchase", "convert");
  else if (lockboxId) cancelParams.set("purchase", "1");
  if (lockboxId) cancelParams.set("box", lockboxId);

  const result = await createOwnerCheckoutSession({
    ownerEmail: owner.email,
    ownerId: owner.id,
    successUrl: `${origin}/terminal/billing?${successParams.toString()}`,
    cancelUrl: `${origin}/terminal/billing?${cancelParams.toString()}`,
    kind,
    lockboxId,
    hasMembership,
    includeMembership,
    membershipPlanId,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  const lockTotal = newLockTotal(pricing);
  const amount =
    kind === "convert"
      ? convertLockTotal(hasMembership, pricing)
      : kind === "additional"
        ? lockTotal
        : lockTotal + (includeMembership ? plan.amount : 0);
  const description =
    kind === "convert"
      ? hasMembership
        ? pricing.conversionFeeLabel
        : `${pricing.conversionFeeLabel} + ${pricing.installFeeLabel}`
      : kind === "additional"
        ? `${pricing.lockboxLabel} + ${pricing.installFeeLabel}`
        : includeMembership
          ? `${pricing.lockboxLabel} + ${pricing.installFeeLabel} + ${plan.name} first month`
          : `${pricing.lockboxLabel} + ${pricing.installFeeLabel}`;

  await recordCheckoutPayment({
    ownerId: owner.id,
    amount,
    description,
    method: result.mode === "sample" ? "sample" : "stripe",
    externalId: result.id,
    status: result.mode === "sample" ? "succeeded" : "pending",
    lockboxId,
  });

  if (includeMembership && result.mode === "sample") {
    await setOwnerMembership(owner.id, true, {
      planId: membershipPlanId,
      stripeSubscriptionId: `sample-sub-${owner.id}`,
      cancelAtPeriodEnd: false,
    });
  }

  redirect(result.url);
}

function requestOrigin(headerList: Headers): string {
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") || "http";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

/** Start (or resume) monthly membership — Stripe Subscription Checkout. */
export async function startMembershipSubscribe(
  _prev: BillingActionState,
  formData: FormData,
): Promise<BillingActionState> {
  const owner = await requireOwnerForAction();
  const membership = await getOwnerMembership(owner.id);
  const planId =
    parseMembershipPlanId(String(formData.get("membershipPlanId") || "")) ||
    membership.planId ||
    DEFAULT_MEMBERSHIP_PLAN_ID;
  const plan = getMembershipPlan(planId);

  if (membership.active && !membership.cancelAtPeriodEnd) {
    return { error: "Membership is already active." };
  }

  if (membership.active && membership.cancelAtPeriodEnd) {
    const resumed = await resumeMembershipSubscription({
      subscriptionId: membership.stripeSubscriptionId,
    });
    if (!resumed.ok) {
      return { error: resumed.error };
    }
    await setOwnerMembership(owner.id, true, {
      planId,
      stripeSubscriptionId: membership.stripeSubscriptionId ?? null,
      cancelAtPeriodEnd: false,
    });
    return { ok: "Membership auto-renew is back on." };
  }

  const origin = requestOrigin(await headers());
  const pricing = await getLivePricing();
  const result = await createMembershipCheckoutSession({
    ownerEmail: owner.email,
    ownerId: owner.id,
    planId,
    successUrl: `${origin}/terminal/billing?membership=subscribed&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${origin}/terminal/billing?membership=canceled`,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  if (result.mode === "sample") {
    await setOwnerMembership(owner.id, true, {
      planId,
      stripeSubscriptionId: result.id,
      cancelAtPeriodEnd: false,
    });
    await recordMembershipCycle({
      ownerId: owner.id,
      amount: plan.amount,
      description: `${pricing.subscriptionLabel} · ${plan.name} · sample subscribe`,
      method: "sample",
      externalId: result.id,
      status: "succeeded",
    });
  }

  redirect(result.url);
}

/** Cancel monthly membership (Stripe cancel-at-period-end, or immediate in sample). */
export async function cancelMembership(
  _prev: BillingActionState,
  _formData: FormData,
): Promise<BillingActionState> {
  const owner = await requireOwnerForAction();
  const membership = await getOwnerMembership(owner.id);
  if (!membership.active) {
    return { error: "No active membership to cancel." };
  }

  const result = await cancelMembershipSubscription({
    subscriptionId: membership.stripeSubscriptionId,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  // Stale/wrong-mode Stripe id — clear local membership so billing matches reality.
  if (result.alreadyGone) {
    await setOwnerMembership(owner.id, false, {
      stripeSubscriptionId: null,
      cancelAtPeriodEnd: false,
    });
    revalidatePath("/terminal/billing");
    revalidatePath("/terminal");
    return {
      ok: "No live Stripe subscription was found for this account — membership is cleared locally. You can subscribe again anytime.",
    };
  }

  if (result.cancelAtPeriodEnd) {
    await setOwnerMembership(owner.id, true, {
      stripeSubscriptionId: membership.stripeSubscriptionId ?? null,
      cancelAtPeriodEnd: true,
    });
    revalidatePath("/terminal/billing");
    return {
      ok: "Membership will end after the current billing period. You keep benefits until then.",
    };
  }

  await setOwnerMembership(owner.id, false, {
    stripeSubscriptionId: null,
    cancelAtPeriodEnd: false,
  });
  revalidatePath("/terminal/billing");
  revalidatePath("/terminal");
  return { ok: "Membership canceled. Monthly charges have stopped." };
}

/** Upgrade an active membership to a higher plan (Stripe prorates). */
export async function upgradeMembership(
  _prev: BillingActionState,
  formData: FormData,
): Promise<BillingActionState> {
  const owner = await requireOwnerForAction();
  const membership = await getOwnerMembership(owner.id);
  if (!membership.active) {
    return { error: "Subscribe before upgrading your plan." };
  }
  if (membership.cancelAtPeriodEnd) {
    return {
      error:
        "Resume auto-renew before upgrading, or subscribe again after the period ends.",
    };
  }

  const planId = parseMembershipPlanId(
    String(formData.get("membershipPlanId") || ""),
  );
  if (!planId) {
    return { error: "Choose a plan to upgrade to." };
  }
  if (!isMembershipUpgrade(membership.planId, planId)) {
    return {
      error: `${getMembershipPlan(planId).name} is not an upgrade from ${membership.planName}.`,
    };
  }

  const plan = getMembershipPlan(planId);
  const result = await upgradeMembershipSubscription({
    subscriptionId: membership.stripeSubscriptionId,
    planId,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  await setOwnerMembership(owner.id, true, {
    planId,
    stripeSubscriptionId: membership.stripeSubscriptionId ?? null,
    cancelAtPeriodEnd: false,
  });

  const pricing = await getLivePricing();
  if (result.mode === "sample") {
    await recordMembershipCycle({
      ownerId: owner.id,
      amount: plan.amount,
      description: `${pricing.subscriptionLabel} · upgrade to ${plan.name} · sample`,
      method: "sample",
      externalId: `sample-upgrade-${owner.id}-${plan.id}-${Date.now()}`,
      status: "succeeded",
    });
  }

  revalidatePath("/terminal/billing");
  revalidatePath("/terminal");
  return {
    ok: `Upgraded to ${plan.name} · ${formatMoney(plan.amount)}/${pricing.subscriptionPeriod}. Stripe prorates the change when live.`,
  };
}
