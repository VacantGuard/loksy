"use client";

import { useActionState } from "react";
import { startCheckout, type BillingActionState } from "@/app/actions/billing";
import {
  convertLockTotal,
  formatMoney,
  newLockTotal,
  type CheckoutKind,
  type LivePricing,
} from "@/lib/pricing";

type Amounts = Pick<
  LivePricing,
  | "lockboxAmount"
  | "installFeeAmount"
  | "conversionFeeAmount"
  | "subscriptionAmount"
>;

export function BillingCheckout({
  paymentsConfigured,
  checkoutKind = "activation",
  lockboxId,
  hasMembership = false,
  pricing,
}: {
  paymentsConfigured: boolean;
  checkoutKind?: CheckoutKind;
  lockboxId?: string;
  hasMembership?: boolean;
  pricing: Amounts;
}) {
  const [state, action, pending] = useActionState<BillingActionState, FormData>(
    startCheckout,
    {},
  );
  const lockTotal = newLockTotal(pricing);
  const total =
    checkoutKind === "convert"
      ? convertLockTotal(hasMembership, pricing)
      : checkoutKind === "additional"
        ? lockTotal
        : lockTotal + pricing.subscriptionAmount;

  return (
    <form action={action} className="mt-8 border border-steel/10 bg-loksy-white p-5">
      <input type="hidden" name="checkoutKind" value={checkoutKind} />
      {lockboxId ? (
        <input type="hidden" name="lockboxId" value={lockboxId} />
      ) : null}
      <p className="font-semibold text-ink">
        {checkoutKind === "convert"
          ? "Complete conversion"
          : "Complete purchase"}
      </p>
      <p className="mt-2 text-sm text-slate">
        {paymentsConfigured
          ? checkoutKind === "convert"
            ? `Starts Stripe Checkout for ${formatMoney(total)} to convert your lockbox.`
            : checkoutKind === "additional"
              ? `Starts Stripe Checkout for ${formatMoney(total)} (lockbox market value + install).`
              : `Starts Stripe Checkout for ${formatMoney(total)} (lockbox + install + first month membership).`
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
            ? `Pay ${formatMoney(total)}`
            : `Complete sample ${formatMoney(total)} purchase`}
      </button>
    </form>
  );
}
