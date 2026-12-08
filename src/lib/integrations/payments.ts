import "server-only";

import { getLivePricing } from "@/lib/db";
import {
  getMembershipPlan,
  type MembershipPlanId,
} from "@/lib/membership-plans";
import {
  convertLockTotal,
  newLockTotal,
  type CheckoutKind,
} from "@/lib/pricing";
import { getPaymentsConfig } from "./config";
import { resolveStripePriceId } from "./stripe-price";

export type CheckoutResult =
  | { ok: true; mode: "live"; url: string; id: string }
  | { ok: true; mode: "sample"; url: string; id: string }
  | { ok: false; error: string };

export async function createOwnerCheckoutSession(input: {
  ownerEmail: string;
  ownerId: string;
  successUrl: string;
  cancelUrl: string;
  kind?: CheckoutKind;
  lockboxId?: string;
  hasMembership?: boolean;
  /** Activation only: include first-month membership in this checkout. */
  includeMembership?: boolean;
  /** Plan for first-month membership when includeMembership is true. */
  membershipPlanId?: MembershipPlanId;
}): Promise<CheckoutResult> {
  const kind = input.kind || "activation";
  const config = getPaymentsConfig();
  const pricing = await getLivePricing();
  const lockTotal = newLockTotal(pricing);
  const hasMembership = Boolean(input.hasMembership);
  const includeMembership =
    kind === "activation" && !hasMembership && Boolean(input.includeMembership);
  const plan = getMembershipPlan(input.membershipPlanId);
  const convertTotal = convertLockTotal(hasMembership, pricing);
  const amount =
    kind === "convert"
      ? convertTotal
      : kind === "additional"
        ? lockTotal
        : lockTotal + (includeMembership ? plan.amount : 0);
  const productName =
    kind === "convert"
      ? hasMembership
        ? pricing.conversionFeeLabel
        : `${pricing.conversionFeeLabel} + ${pricing.installFeeLabel}`
      : kind === "additional"
        ? `${pricing.lockboxLabel} + ${pricing.installFeeLabel}`
        : includeMembership
          ? `${pricing.lockboxLabel} + ${pricing.installFeeLabel} + ${plan.name} first month`
          : `${pricing.lockboxLabel} + ${pricing.installFeeLabel}`;

  if (!config.configured) {
    // Never fulfill unpaid checkout in production — require Stripe.
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        error: "Payments are not configured. Connect Stripe to checkout.",
      };
    }
    const id = `sample-checkout-${Date.now()}`;
    console.info("[loksy:payments:sample]", {
      id,
      ownerId: input.ownerId,
      email: input.ownerEmail,
      kind,
      amount,
      hasMembership,
      includeMembership,
      membershipPlanId: plan.id,
      lockboxId: input.lockboxId,
    });
    return {
      ok: true,
      mode: "sample",
      id,
      url: `${input.successUrl}${input.successUrl.includes("?") ? "&" : "?"}checkout=sample`,
    };
  }

  try {
    const params = new URLSearchParams();
    params.set("success_url", input.successUrl);
    params.set("cancel_url", input.cancelUrl);
    params.set("customer_email", input.ownerEmail);
    params.set("client_reference_id", input.ownerId);
    params.set("metadata[ownerId]", input.ownerId);
    params.set("metadata[source]", "loksy-owner-billing");
    params.set("metadata[checkoutKind]", kind);
    params.set(
      "metadata[includeMembership]",
      includeMembership ? "1" : "0",
    );
    if (includeMembership) {
      params.set("metadata[membershipPlanId]", plan.id);
      params.set("subscription_data[metadata][membershipPlanId]", plan.id);
      params.set("subscription_data[metadata][ownerId]", input.ownerId);
    }
    if (input.lockboxId) {
      params.set("metadata[lockboxId]", input.lockboxId);
    }

    if (kind === "convert") {
      params.set("mode", "payment");
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[0][price_data][currency]", "usd");
      params.set(
        "line_items[0][price_data][product_data][name]",
        pricing.conversionFeeLabel,
      );
      params.set(
        "line_items[0][price_data][unit_amount]",
        String(pricing.conversionFeeAmount * 100),
      );
      if (!hasMembership) {
        params.set("line_items[1][quantity]", "1");
        params.set("line_items[1][price_data][currency]", "usd");
        params.set(
          "line_items[1][price_data][product_data][name]",
          pricing.installFeeLabel,
        );
        params.set(
          "line_items[1][price_data][unit_amount]",
          String(pricing.installFeeAmount * 100),
        );
      }
    } else if (kind === "additional") {
      params.set("mode", "payment");
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[0][price_data][currency]", "usd");
      params.set(
        "line_items[0][price_data][product_data][name]",
        pricing.lockboxLabel,
      );
      params.set(
        "line_items[0][price_data][unit_amount]",
        String(pricing.lockboxAmount * 100),
      );
      params.set("line_items[1][quantity]", "1");
      params.set("line_items[1][price_data][currency]", "usd");
      params.set(
        "line_items[1][price_data][product_data][name]",
        pricing.installFeeLabel,
      );
      params.set(
        "line_items[1][price_data][unit_amount]",
        String(pricing.installFeeAmount * 100),
      );
    } else if (includeMembership && config.flatFeePriceId) {
      const flat = await resolveStripePriceId(
        config.secretKey,
        config.flatFeePriceId,
      );
      if (!flat.ok) return { ok: false, error: flat.error };
      const planPriceId =
        plan.id === "professional"
          ? config.professionalPriceId
          : plan.id === "business"
            ? config.businessPriceId
            : config.starterPriceId;
      params.set("mode", "subscription");
      params.set("line_items[0][price]", flat.priceId);
      params.set("line_items[0][quantity]", "1");
      if (planPriceId) {
        const sub = await resolveStripePriceId(config.secretKey, planPriceId);
        if (!sub.ok) return { ok: false, error: sub.error };
        params.set("line_items[1][price]", sub.priceId);
        params.set("line_items[1][quantity]", "1");
      } else {
        params.set("line_items[1][quantity]", "1");
        params.set("line_items[1][price_data][currency]", "usd");
        params.set(
          "line_items[1][price_data][product_data][name]",
          `${pricing.subscriptionLabel} · ${plan.name}`,
        );
        params.set(
          "line_items[1][price_data][unit_amount]",
          String(plan.amountCents),
        );
        params.set("line_items[1][price_data][recurring][interval]", "month");
      }
    } else if (config.flatFeePriceId) {
      const flat = await resolveStripePriceId(
        config.secretKey,
        config.flatFeePriceId,
      );
      if (!flat.ok) return { ok: false, error: flat.error };
      params.set("mode", "payment");
      params.set("line_items[0][price]", flat.priceId);
      params.set("line_items[0][quantity]", "1");
    } else if (includeMembership) {
      params.set("mode", "subscription");
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[0][price_data][currency]", "usd");
      params.set(
        "line_items[0][price_data][product_data][name]",
        `${pricing.lockboxLabel} + ${pricing.installFeeLabel}`,
      );
      params.set(
        "line_items[0][price_data][unit_amount]",
        String(lockTotal * 100),
      );
      params.set("line_items[1][quantity]", "1");
      params.set("line_items[1][price_data][currency]", "usd");
      params.set(
        "line_items[1][price_data][product_data][name]",
        `${pricing.subscriptionLabel} · ${plan.name}`,
      );
      params.set(
        "line_items[1][price_data][unit_amount]",
        String(plan.amountCents),
      );
      params.set("line_items[1][price_data][recurring][interval]", "month");
    } else {
      params.set("mode", "payment");
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[0][price_data][currency]", "usd");
      params.set(
        "line_items[0][price_data][product_data][name]",
        productName,
      );
      params.set(
        "line_items[0][price_data][unit_amount]",
        String(amount * 100),
      );
    }

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      url?: string;
      error?: { message?: string };
    };

    if (!res.ok || !data.url || !data.id) {
      return {
        ok: false,
        error: data.error?.message || `Stripe error (${res.status})`,
      };
    }

    return { ok: true, mode: "live", id: data.id, url: data.url };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Checkout failed",
    };
  }
}
