import { NextResponse } from "next/server";
import {
  findOwnerByStripeCustomerId,
  findOwnerByStripeSubscriptionId,
  getLivePricing,
  recordCheckoutPayment,
  recordMembershipCycle,
  setOwnerMembership,
} from "@/lib/db";
import { getPaymentsConfig } from "@/lib/integrations/config";
import {
  getMembershipPlan,
  parseMembershipPlanId,
} from "@/lib/membership-plans";
import { verifyStripeWebhookSignature } from "@/lib/stripe-webhook";

type StripeObject = {
  id?: string;
  object?: string;
  customer?: string | { id?: string };
  subscription?: string | { id?: string };
  client_reference_id?: string;
  metadata?: Record<string, string>;
  mode?: string;
  cancel_at_period_end?: boolean;
  status?: string;
  amount_paid?: number;
  billing_reason?: string;
};

type StripeEvent = {
  id?: string;
  type?: string;
  data?: { object?: StripeObject };
};

function customerId(value: StripeObject["customer"]): string | undefined {
  if (!value) return undefined;
  return typeof value === "string" ? value : value.id;
}

function subscriptionId(
  value: StripeObject["subscription"],
): string | undefined {
  if (!value) return undefined;
  return typeof value === "string" ? value : value.id;
}

async function resolveOwnerId(obj: StripeObject): Promise<string | null> {
  const fromMeta = obj.metadata?.ownerId || obj.client_reference_id;
  if (fromMeta) return fromMeta;

  const subId = obj.id?.startsWith("sub_")
    ? obj.id
    : subscriptionId(obj.subscription);
  if (subId) {
    const bySub = await findOwnerByStripeSubscriptionId(subId);
    if (bySub) return bySub.id;
  }

  const cust = customerId(obj.customer);
  if (cust) {
    const byCustomer = await findOwnerByStripeCustomerId(cust);
    if (byCustomer) return byCustomer.id;
  }

  return null;
}

/** Stripe webhook — membership sync. Live mode requires a valid Stripe-Signature. */
export async function POST(request: Request) {
  const config = getPaymentsConfig();
  const payload = await request.text();

  // Stripe live key without webhook secret must not silently accept events.
  if (config.configured && !config.webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is required when Stripe is connected" },
      { status: 503 },
    );
  }

  if (!config.webhookSecret) {
    console.info("[loksy:stripe:webhook:sample]", {
      bytes: payload.length,
      note: "Stripe not connected — acknowledging only",
    });
    return NextResponse.json({ received: true, mode: "sample" });
  }

  const signatureHeader = request.headers.get("stripe-signature");
  if (
    !verifyStripeWebhookSignature({
      payload,
      signatureHeader,
      secret: config.webhookSecret,
    })
  ) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(payload) as StripeEvent;
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  console.info("[loksy:stripe:webhook]", {
    id: event.id,
    type: event.type,
  });

  const obj = event.data?.object;
  if (!obj) {
    return NextResponse.json({ received: true, mode: "live" });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const ownerId = await resolveOwnerId(obj);
      const kind = obj.metadata?.checkoutKind;
      const includeMembership = obj.metadata?.includeMembership === "1";
      const isMembershipOnly = kind === "membership";
      const activatesMembership =
        isMembershipOnly ||
        includeMembership ||
        (obj.mode === "subscription" && kind === "activation");

      if (ownerId && activatesMembership) {
        const subId = subscriptionId(obj.subscription);
        const custId = customerId(obj.customer);
        const planId = parseMembershipPlanId(obj.metadata?.membershipPlanId);
        await setOwnerMembership(ownerId, true, {
          planId: planId ?? undefined,
          stripeCustomerId: custId ?? null,
          stripeSubscriptionId: subId ?? null,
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
            externalId: obj.id,
            status: "succeeded",
          });
        }
      }

      // Record lock/install (or convert) payment even when membership was
      // bundled in the same Stripe subscription-mode session.
      if (
        ownerId &&
        !isMembershipOnly &&
        (obj.mode === "payment" ||
          obj.mode === "subscription" ||
          kind === "install" ||
          kind === "activation" ||
          kind === "convert" ||
          kind === "additional")
      ) {
        const pricing = await getLivePricing();
        const amountCents =
          typeof (obj as { amount_total?: number }).amount_total === "number"
            ? (obj as { amount_total?: number }).amount_total!
            : null;
        const description =
          kind === "convert"
            ? pricing.conversionFeeLabel
            : kind === "additional"
              ? `${pricing.lockboxLabel} + ${pricing.installFeeLabel}`
              : includeMembership || obj.mode === "subscription"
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
          externalId: obj.id,
          status: "succeeded",
          lockboxId: obj.metadata?.lockboxId,
        });
      }
    }

    if (event.type === "customer.subscription.updated") {
      const ownerId = await resolveOwnerId(obj);
      if (ownerId && obj.id) {
        const active =
          obj.status === "active" ||
          obj.status === "trialing" ||
          obj.status === "past_due";
        await setOwnerMembership(ownerId, active, {
          stripeSubscriptionId: obj.id,
          cancelAtPeriodEnd: Boolean(obj.cancel_at_period_end),
          stripeCustomerId: customerId(obj.customer) ?? null,
        });
      }
    }

    if (event.type === "customer.subscription.deleted") {
      const ownerId = await resolveOwnerId(obj);
      if (ownerId) {
        await setOwnerMembership(ownerId, false, {
          stripeSubscriptionId: null,
          cancelAtPeriodEnd: false,
        });
      }
    }

    if (
      event.type === "invoice.paid" &&
      (obj.billing_reason === "subscription_cycle" ||
        obj.billing_reason === "subscription_create")
    ) {
      const ownerId = await resolveOwnerId(obj);
      if (ownerId) {
        const pricing = await getLivePricing();
        const cents = typeof obj.amount_paid === "number" ? obj.amount_paid : null;
        await recordMembershipCycle({
          ownerId,
          amount:
            cents !== null
              ? Math.round(cents) / 100
              : pricing.subscriptionAmount,
          description: `${pricing.subscriptionLabel} · ${obj.billing_reason}`,
          method: "stripe",
          externalId: obj.id,
          status: "succeeded",
        });
        await setOwnerMembership(ownerId, true, {
          stripeSubscriptionId: subscriptionId(obj.subscription) ?? undefined,
          stripeCustomerId: customerId(obj.customer) ?? undefined,
          cancelAtPeriodEnd: false,
        });
      }
    }
  } catch (err) {
    console.error("[loksy:stripe:webhook:handler]", err);
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true, mode: "live" });
}
