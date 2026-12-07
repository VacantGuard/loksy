import "server-only";

import {
  convertLockTotal,
  newLockTotal,
  PRICING,
  type CheckoutKind,
} from "@/lib/pricing";
import { getPaymentsConfig } from "./config";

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
}): Promise<CheckoutResult> {
  const kind = input.kind || "activation";
  const config = getPaymentsConfig();
  const lockTotal = newLockTotal();
  const hasMembership = Boolean(input.hasMembership);
  const convertTotal = convertLockTotal(hasMembership);
  const amount =
    kind === "convert"
      ? convertTotal
      : kind === "additional"
        ? lockTotal
        : lockTotal + PRICING.subscriptionAmount;
  const productName =
    kind === "convert"
      ? hasMembership
        ? PRICING.conversionFeeLabel
        : `${PRICING.conversionFeeLabel} + ${PRICING.installFeeLabel}`
      : kind === "additional"
        ? `${PRICING.lockboxLabel} + ${PRICING.installFeeLabel}`
        : `${PRICING.lockboxLabel} + ${PRICING.installFeeLabel} + first month`;

  if (!config.configured) {
    const id = `sample-checkout-${Date.now()}`;
    console.info("[loksy:payments:sample]", {
      id,
      ownerId: input.ownerId,
      email: input.ownerEmail,
      kind,
      amount,
      hasMembership,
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
    if (input.lockboxId) {
      params.set("metadata[lockboxId]", input.lockboxId);
    }

    if (kind === "convert") {
      params.set("mode", "payment");
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[0][price_data][currency]", "usd");
      params.set(
        "line_items[0][price_data][product_data][name]",
        PRICING.conversionFeeLabel,
      );
      params.set(
        "line_items[0][price_data][unit_amount]",
        String(PRICING.conversionFeeAmount * 100),
      );
      if (!hasMembership) {
        params.set("line_items[1][quantity]", "1");
        params.set("line_items[1][price_data][currency]", "usd");
        params.set(
          "line_items[1][price_data][product_data][name]",
          PRICING.installFeeLabel,
        );
        params.set(
          "line_items[1][price_data][unit_amount]",
          String(PRICING.installFeeAmount * 100),
        );
      }
    } else if (kind === "additional") {
      params.set("mode", "payment");
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[0][price_data][currency]", "usd");
      params.set(
        "line_items[0][price_data][product_data][name]",
        PRICING.lockboxLabel,
      );
      params.set(
        "line_items[0][price_data][unit_amount]",
        String(PRICING.lockboxAmount * 100),
      );
      params.set("line_items[1][quantity]", "1");
      params.set("line_items[1][price_data][currency]", "usd");
      params.set(
        "line_items[1][price_data][product_data][name]",
        PRICING.installFeeLabel,
      );
      params.set(
        "line_items[1][price_data][unit_amount]",
        String(PRICING.installFeeAmount * 100),
      );
    } else if (config.flatFeePriceId && config.subscriptionPriceId) {
      params.set("mode", "subscription");
      params.set("line_items[0][price]", config.flatFeePriceId);
      params.set("line_items[0][quantity]", "1");
      params.set("line_items[1][price]", config.subscriptionPriceId);
      params.set("line_items[1][quantity]", "1");
    } else if (config.flatFeePriceId) {
      params.set("mode", "payment");
      params.set("line_items[0][price]", config.flatFeePriceId);
      params.set("line_items[0][quantity]", "1");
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
