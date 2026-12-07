"use client";

import { useActionState } from "react";
import { startCheckout, type BillingActionState } from "@/app/actions/billing";

export function BillingCheckout({
  paymentsConfigured,
}: {
  paymentsConfigured: boolean;
}) {
  const [state, action, pending] = useActionState<BillingActionState, FormData>(
    startCheckout,
    {},
  );

  return (
    <form action={action} className="mt-8 border border-steel/10 bg-loksy-white p-5">
      <p className="font-semibold text-ink">Pay with Stripe</p>
      <p className="mt-2 text-sm text-slate">
        {paymentsConfigured
          ? "Starts Stripe Checkout for the install flat fee (and subscription when Price IDs are set)."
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
            ? "Continue to Stripe Checkout"
            : "Try sample checkout"}
      </button>
    </form>
  );
}
