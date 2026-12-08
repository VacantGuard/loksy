import "server-only";

import {
  getLivePricing,
  recordCheckoutPayment,
  recordMembershipCycle,
  setOwnerMembership,
} from "@/lib/db";
import {
  getMembershipPlan,
  parseMembershipPlanId,
} from "@/lib/membership-plans";
import { getPaymentsConfig } from "./config";

type StripeSession = {
  id?: string;
  object?: string;
  payment_status?: string;
  status?: string;
  mode?: string;
  amount_total?: number;
  customer?: string | { id?: string };
  subscription?: string | { id?: string };
  client_reference_id?: string;
  metadata?: Record<string, string>;
};

function customerId(value: StripeSession["customer"]): string | undefined {
  if (!value) return undefined;
  return typeof value === "string" ? value : value.id;
}

function subscriptionId(
  value: StripeSession["subscription"],
): string | undefined {
  if (!value) return undefined;
  return typeof value === "string" ? value : value.id;
}

export async function retrieveCheckoutSession(
  sessionId: string,
): Promise<StripeSession | null> {
  const config = getPaymentsConfig();
  if (!config.configured || !sessionId.startsWith("cs_")) return null;

  const res = await fetch(
    `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=subscription`,
    {
      headers: { Authorization: `Bearer ${config.secretKey}` },
      cache: "no-store",
    },
  );
  if (!res.ok) return null;
  return (await res.json()) as StripeSession;
}

/**
 * Apply lock + membership side effects for a completed Checkout session.
 * Safe to call from the webhook or the billing success return (idempotent).
 */
export async function fulfillCheckoutSession(input: {
  session: StripeSession;
  /** Prefer the signed-in owner; falls back to Stripe metadata. */
  ownerId?: string | null;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = input.session;
  if (!session.id) return { ok: false, error: "Missing session id." };

  const paid =
    session.payment_status === "paid" ||
    session.status === "complete" ||
    session.payment_status === "no_payment_required";
  if (!paid) {
    return { ok: false, error: "Checkout session is not paid yet." };
  }

  const ownerId =
    input.ownerId ||
    session.metadata?.ownerId ||
    session.client_reference_id ||
    null;
  if (!ownerId) {
    return { ok: false, error: "Could not resolve owner for this checkout." };
  }

  const kind = session.metadata?.checkoutKind;
  const includeMembership = session.metadata?.includeMembership === "1";
  const isMembershipOnly = kind === "membership";
  const activatesMembership =
    isMembershipOnly ||
    includeMembership ||
    (session.mode === "subscription" && kind === "activation");

  if (activatesMembership) {
    const planId = parseMembershipPlanId(session.metadata?.membershipPlanId);
    await setOwnerMembership(ownerId, true, {
      planId: planId ?? undefined,
      stripeCustomerId: customerId(session.customer) ?? null,
      stripeSubscriptionId: subscriptionId(session.subscription) ?? null,
      cancelAtPeriodEnd: false,
    });
    if (isMembershipOnly) {
      const pricing = await getLivePricing();
      const plan = getMembershipPlan(planId);
      await recordMembershipCycle({
        ownerId,
        amount: plan.amount,
        description: `${pricing.subscriptionLabel} · ${plan.name} · subscribe`,
        method: "stripe",
        externalId: session.id,
        status: "succeeded",
      });
    }
  }

  if (
    !isMembershipOnly &&
    (session.mode === "payment" ||
      session.mode === "subscription" ||
      kind === "install" ||
      kind === "activation" ||
      kind === "convert" ||
      kind === "additional")
  ) {
    const pricing = await getLivePricing();
    const amountCents =
      typeof session.amount_total === "number" ? session.amount_total : null;
    const description =
      kind === "convert"
        ? pricing.conversionFeeLabel
        : kind === "additional"
          ? `${pricing.lockboxLabel} + ${pricing.installFeeLabel}`
          : includeMembership || session.mode === "subscription"
            ? `${pricing.lockboxLabel} + ${pricing.installFeeLabel} + first month`
            : pricing.flatFeeLabel;
    await recordCheckoutPayment({
      ownerId,
      amount:
        amountCents !== null
          ? Math.round(amountCents) / 100
          : includeMembership
            ? pricing.flatFeeAmount + pricing.subscriptionAmount
            : pricing.flatFeeAmount,
      description,
      method: "stripe",
      externalId: session.id,
      status: "succeeded",
      lockboxId: session.metadata?.lockboxId,
    });
  }

  return { ok: true };
}
