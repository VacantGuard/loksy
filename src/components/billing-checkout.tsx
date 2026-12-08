"use client";

import { useActionState, useState } from "react";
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
  | "subscriptionPeriod"
  | "subscriptionLabel"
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
  // New locks used to force membership — owners can now add or remove it.
  const [includeMembership, setIncludeMembership] = useState(
    checkoutKind === "activation" && !hasMembership,
  );

  const lockTotal = newLockTotal(pricing);
  const canToggleMembership =
    checkoutKind === "activation" && !hasMembership;
  const withMembership = canToggleMembership && includeMembership;

  const total =
    checkoutKind === "convert"
      ? convertLockTotal(hasMembership, pricing)
      : checkoutKind === "additional"
        ? lockTotal
        : lockTotal + (withMembership ? pricing.subscriptionAmount : 0);

  const payLabel = (() => {
    if (checkoutKind === "convert") {
      return `Starts Stripe Checkout for ${formatMoney(total)} to convert your lockbox.`;
    }
    if (checkoutKind === "additional") {
      return `Starts Stripe Checkout for ${formatMoney(total)} (lockbox market value + install).`;
    }
    if (withMembership) {
      return `Starts Stripe Checkout for ${formatMoney(total)} (lockbox + install + first month membership).`;
    }
    return `Starts Stripe Checkout for ${formatMoney(total)} (lockbox + install). Membership can be added below.`;
  })();

  return (
    <form action={action} className="mt-8 border border-steel/10 bg-loksy-white p-5">
      <input type="hidden" name="checkoutKind" value={checkoutKind} />
      {lockboxId ? (
        <input type="hidden" name="lockboxId" value={lockboxId} />
      ) : null}
      <input
        type="hidden"
        name="includeMembership"
        value={withMembership ? "1" : "0"}
      />

      <p className="font-semibold text-ink">
        {checkoutKind === "convert"
          ? "Complete conversion"
          : "Complete purchase"}
      </p>
      <p className="mt-2 text-sm text-slate">
        {paymentsConfigured
          ? payLabel
          : "Stripe is not connected yet — this runs in sample mode and returns you here without charging."}
      </p>

      {checkoutKind === "activation" ? (
        <div className="mt-4 border border-steel/10 bg-paper/70 px-3 py-3">
          {hasMembership ? (
            <p className="text-sm text-steel">
              Membership is already active — this checkout is lockbox + install
              only ({formatMoney(lockTotal)}).
            </p>
          ) : (
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 shrink-0 rounded border-steel/30 text-lake focus:ring-lake"
                checked={includeMembership}
                onChange={(e) => setIncludeMembership(e.target.checked)}
              />
              <span className="text-sm text-steel">
                <span className="font-semibold text-ink">
                  Include {pricing.subscriptionLabel}
                </span>{" "}
                ({formatMoney(pricing.subscriptionAmount)}/
                {pricing.subscriptionPeriod})
                <span className="mt-1 block text-fog">
                  Free relocations, discounted conversions, and owner-terminal
                  benefits. Uncheck to pay lockbox + install only.
                </span>
              </span>
            </label>
          )}
          <ul className="mt-3 space-y-1 text-sm text-steel">
            <li>
              Lockbox + install:{" "}
              <strong className="text-ink">{formatMoney(lockTotal)}</strong>
            </li>
            {withMembership ? (
              <li>
                First month membership:{" "}
                <strong className="text-ink">
                  {formatMoney(pricing.subscriptionAmount)}
                </strong>
              </li>
            ) : null}
            <li>
              Due now:{" "}
              <strong className="text-ink">{formatMoney(total)}</strong>
            </li>
          </ul>
        </div>
      ) : null}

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
