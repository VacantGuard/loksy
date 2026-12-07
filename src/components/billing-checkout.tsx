"use client";

import { useActionState } from "react";
import { startCheckout, type BillingActionState } from "@/app/actions/billing";
import { formatMoney, PRICING, type CheckoutKind } from "@/lib/pricing";

export function BillingCheckout({
  paymentsConfigured,
  checkoutKind = "activation",
  lockboxId,
}: {
  paymentsConfigured: boolean;
  checkoutKind?: CheckoutKind;
  lockboxId?: string;
}) {
  const [state, action, pending] = useActionState<BillingActionState, FormData>(
    startCheckout,
    {},
  );
  const isAdditional = checkoutKind === "additional";

  return (
    <form action={action} className="mt-8 border border-steel/10 bg-loksy-white p-5">
      <input type="hidden" name="checkoutKind" value={checkoutKind} />
      {lockboxId ? (
        <input type="hidden" name="lockboxId" value={lockboxId} />
      ) : null}
      <p className="font-semibold text-ink">
        {isAdditional ? "Pay additional lock fee" : "Complete purchase"}
      </p>
      <p className="mt-2 text-sm text-slate">
        {paymentsConfigured
          ? isAdditional
            ? `Starts Stripe Checkout for the ${formatMoney(PRICING.additionalBoxAmount)} additional lock fee.`
            : "Starts Stripe Checkout for this virtual lock activation (and subscription when Price IDs are set)."
          : "Stripe is not connected yet — this runs in sample mode and returns you here without charging."}
      </p>
      {state.error ? (
        <p className="mt-3 text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" className="btn-primary mt-4" disabled={pending}>
        {pending
          ? "Starting checkout…"
          : paymentsConfigured
            ? isAdditional
              ? `Pay ${formatMoney(PRICING.additionalBoxAmount)}`
              : "Purchase virtual lock"
            : isAdditional
              ? `Complete sample ${formatMoney(PRICING.additionalBoxAmount)} fee`
              : "Complete sample purchase"}
      </button>
    </form>
  );
}
