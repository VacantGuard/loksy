import "server-only";

import { getLivePricing } from "@/lib/db";
import {
  getMembershipPlan,
  type MembershipPlanId,
} from "@/lib/membership-plans";
import { getPaymentsConfig } from "./config";
import { resolveStripePriceId } from "./stripe-price";

export type MembershipCheckoutResult =
  | { ok: true; mode: "live" | "sample"; url: string; id: string }
  | { ok: false; error: string };

export type MembershipCancelResult =
  | {
      ok: true;
      mode: "live" | "sample";
      cancelAtPeriodEnd: boolean;
      /** Stripe had no matching sub — local membership should be cleared now. */
      alreadyGone?: boolean;
    }
  | { ok: false; error: string };

async function stripeForm(
  secretKey: string,
  path: string,
  params: URLSearchParams,
  method: "POST" | "DELETE" = "POST",
) {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: method === "DELETE" ? undefined : params.toString(),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown> & {
    id?: string;
    url?: string;
    customer?: string;
    subscription?: string;
    cancel_at_period_end?: boolean;
    error?: { message?: string; code?: string; type?: string };
  };
  return { res, data };
}

/** Stripe already deleted / wrong-mode id — treat as gone for local cleanup. */
function isMissingStripeSubscription(data: {
  error?: { message?: string; code?: string };
}): boolean {
  const code = data.error?.code || "";
  const message = (data.error?.message || "").toLowerCase();
  return (
    code === "resource_missing" ||
    message.includes("no such subscription")
  );
}

function stripePriceIdForPlan(
  config: ReturnType<typeof getPaymentsConfig>,
  planId: MembershipPlanId,
): string {
  if (planId === "professional") return config.professionalPriceId;
  if (planId === "business") return config.businessPriceId;
  return config.starterPriceId;
}

/** Stripe Checkout in subscription mode — auto-charges monthly. */
export async function createMembershipCheckoutSession(input: {
  ownerEmail: string;
  ownerId: string;
  successUrl: string;
  cancelUrl: string;
  planId: MembershipPlanId;
}): Promise<MembershipCheckoutResult> {
  const config = getPaymentsConfig();
  const pricing = await getLivePricing();
  const plan = getMembershipPlan(input.planId);

  if (!config.configured) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        error: "Payments are not configured. Connect Stripe to subscribe.",
      };
    }
    const id = `sample-membership-${Date.now()}`;
    console.info("[loksy:membership:sample:subscribe]", {
      id,
      ownerId: input.ownerId,
      email: input.ownerEmail,
      planId: plan.id,
      amount: plan.amount,
    });
    return {
      ok: true,
      mode: "sample",
      id,
      url: `${input.successUrl}${input.successUrl.includes("?") ? "&" : "?"}membership=subscribed&checkout=sample&plan=${plan.id}`,
    };
  }

  try {
    const params = new URLSearchParams();
    params.set("mode", "subscription");
    params.set("success_url", input.successUrl);
    params.set("cancel_url", input.cancelUrl);
    params.set("customer_email", input.ownerEmail);
    params.set("client_reference_id", input.ownerId);
    params.set("metadata[ownerId]", input.ownerId);
    params.set("metadata[source]", "loksy-owner-membership");
    params.set("metadata[checkoutKind]", "membership");
    params.set("metadata[membershipPlanId]", plan.id);
    params.set("subscription_data[metadata][ownerId]", input.ownerId);
    params.set("subscription_data[metadata][source]", "loksy-owner-membership");
    params.set("subscription_data[metadata][membershipPlanId]", plan.id);
    params.set("line_items[0][quantity]", "1");

    const configuredPriceId = stripePriceIdForPlan(config, plan.id);
    if (configuredPriceId) {
      const resolved = await resolveStripePriceId(
        config.secretKey,
        configuredPriceId,
      );
      if (!resolved.ok) {
        return { ok: false, error: resolved.error };
      }
      params.set("line_items[0][price]", resolved.priceId);
    } else {
      params.set("line_items[0][price_data][currency]", "usd");
      params.set(
        "line_items[0][price_data][product_data][name]",
        `${pricing.subscriptionLabel} · ${plan.name}`,
      );
      params.set(
        "line_items[0][price_data][unit_amount]",
        String(plan.amountCents),
      );
      params.set("line_items[0][price_data][recurring][interval]", "month");
    }

    const { res, data } = await stripeForm(
      config.secretKey,
      "/checkout/sessions",
      params,
    );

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
      error: err instanceof Error ? err.message : "Membership checkout failed",
    };
  }
}

/** Cancel Stripe subscription at period end (or immediately in sample mode). */
export async function cancelMembershipSubscription(input: {
  subscriptionId?: string;
}): Promise<MembershipCancelResult> {
  const config = getPaymentsConfig();

  if (!config.configured) {
    console.info("[loksy:membership:sample:cancel]", {
      subscriptionId: input.subscriptionId || "none",
    });
    return { ok: true, mode: "sample", cancelAtPeriodEnd: false };
  }

  if (!input.subscriptionId?.startsWith("sub_")) {
    return {
      ok: false,
      error: "A live Stripe subscription id is required to cancel membership.",
    };
  }

  try {
    const params = new URLSearchParams();
    params.set("cancel_at_period_end", "true");
    const { res, data } = await stripeForm(
      config.secretKey,
      `/subscriptions/${encodeURIComponent(input.subscriptionId)}`,
      params,
    );

    if (!res.ok) {
      if (isMissingStripeSubscription(data)) {
        console.warn("[loksy:membership:cancel:missing-sub]", {
          subscriptionId: input.subscriptionId,
          message: data.error?.message,
        });
        return {
          ok: true,
          mode: "live",
          cancelAtPeriodEnd: false,
          alreadyGone: true,
        };
      }
      return {
        ok: false,
        error: data.error?.message || `Stripe cancel failed (${res.status})`,
      };
    }

    return {
      ok: true,
      mode: "live",
      cancelAtPeriodEnd: Boolean(data.cancel_at_period_end ?? true),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Cancel failed",
    };
  }
}

/** Undo cancel-at-period-end so monthly auto-charge continues. */
export async function resumeMembershipSubscription(input: {
  subscriptionId?: string;
}): Promise<MembershipCancelResult> {
  const config = getPaymentsConfig();

  if (!config.configured) {
    console.info("[loksy:membership:sample:resume]", {
      subscriptionId: input.subscriptionId || "none",
    });
    return { ok: true, mode: "sample", cancelAtPeriodEnd: false };
  }

  if (!input.subscriptionId?.startsWith("sub_")) {
    return {
      ok: false,
      error: "A live Stripe subscription id is required to resume membership.",
    };
  }

  try {
    const params = new URLSearchParams();
    params.set("cancel_at_period_end", "false");
    const { res, data } = await stripeForm(
      config.secretKey,
      `/subscriptions/${encodeURIComponent(input.subscriptionId)}`,
      params,
    );

    if (!res.ok) {
      return {
        ok: false,
        error: data.error?.message || `Stripe resume failed (${res.status})`,
      };
    }

    return {
      ok: true,
      mode: "live",
      cancelAtPeriodEnd: Boolean(data.cancel_at_period_end),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Resume failed",
    };
  }
}
