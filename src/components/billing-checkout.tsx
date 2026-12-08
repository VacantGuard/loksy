"use client";

import { useActionState, useState } from "react";
import { startCheckout, type BillingActionState } from "@/app/actions/billing";
import {
  DEFAULT_MEMBERSHIP_PLAN_ID,
  MEMBERSHIP_PLAN_LIST,
  getMembershipPlan,
  type MembershipPlanId,
} from "@/lib/membership-plans";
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
  | "subscriptionPeriod"
  | "subscriptionLabel"
>;

export function BillingCheckout({
  paymentsConfigured,
  checkoutKind = "activation",
  lockboxId,
  hasMembership = false,
  pricing,
  defaultPlanId = DEFAULT_MEMBERSHIP_PLAN_ID,
}: {
  paymentsConfigured: boolean;
  checkoutKind?: CheckoutKind;
  lockboxId?: string;
  hasMembership?: boolean;
  pricing: Amounts;
  defaultPlanId?: MembershipPlanId;
}) {
  const [state, action, pending] = useActionState<BillingActionState, FormData>(
    startCheckout,
    {},
  );
  const [includeMembership, setIncludeMembership] = useState(
    checkoutKind === "activation" && !hasMembership,
  );
  const [planId, setPlanId] = useState<MembershipPlanId>(defaultPlanId);
  const plan = getMembershipPlan(planId);

  const lockTotal = newLockTotal(pricing);
  const canToggleMembership =
    checkoutKind === "activation" && !hasMembership;
  const withMembership = canToggleMembership && includeMembership;

  const total =
    checkoutKind === "convert"
      ? convertLockTotal(hasMembership, pricing)
      : checkoutKind === "additional"
        ? lockTotal
        : lockTotal + (withMembership ? plan.amount : 0);

  const payLabel = (() => {
    if (checkoutKind === "convert") {
      return `Starts Stripe Checkout for ${formatMoney(total)} to convert your lockbox.`;
    }
    if (checkoutKind === "additional") {
      return `Starts Stripe Checkout for ${formatMoney(total)} (lockbox market value + install).`;
    }
    if (withMembership) {
      return `Starts Stripe Checkout for ${formatMoney(total)} (lockbox + install + ${plan.name} first month).`;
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
      <input type="hidden" name="membershipPlanId" value={planId} />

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
              only ({formatMoney(lockTotal)}). New lockboxes still count toward
              your plan’s active-box limit.
            </p>
          ) : (
            <>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 rounded border-steel/30 text-lake focus:ring-lake"
                  checked={includeMembership}
                  onChange={(e) => setIncludeMembership(e.target.checked)}
                />
                  <span className="text-sm text-steel">
                  <span className="font-semibold text-ink">
                    Add membership to this total
                  </span>
                  <span className="mt-1 block text-fog">
                    First month is added to Due now (plans from{" "}
                    {formatMoney(
                      getMembershipPlan(DEFAULT_MEMBERSHIP_PLAN_ID).amount,
                    )}
                    /mo). Uncheck to pay lockbox + install only — subscribe later
                    from Billing.
                  </span>
                </span>
              </label>

              {includeMembership ? (
                <fieldset className="mt-4 space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wide text-fog">
                    Choose a plan
                  </legend>
                  {MEMBERSHIP_PLAN_LIST.map((item) => (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 ${
                        planId === item.id
                          ? "border-lake/40 bg-lake/5"
                          : "border-steel/10 bg-loksy-white"
                      }`}
                    >
                      <input
                        type="radio"
                        className="mt-1"
                        name="planPicker"
                        checked={planId === item.id}
                        onChange={() => setPlanId(item.id)}
                      />
                      <span className="text-sm text-steel">
                        <span className="font-semibold text-ink">
                          {item.name} · {formatMoney(item.amount)}/
                          {pricing.subscriptionPeriod}
                        </span>
                        <span className="mt-0.5 block text-fog">
                          Up to {item.maxActiveBoxes} active lockbox
                          {item.maxActiveBoxes === 1 ? "" : "es"} · 1
                          complimentary relocation per box / month
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              ) : null}
            </>
          )}
          <ul className="mt-3 space-y-1 text-sm text-steel">
            <li>
              Lockbox + install:{" "}
              <strong className="text-ink">{formatMoney(lockTotal)}</strong>
            </li>
            {withMembership ? (
              <li>
                First month · {plan.name}:{" "}
                <strong className="text-ink">{formatMoney(plan.amount)}</strong>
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
            : `Sample pay ${formatMoney(total)}`}
      </button>
    </form>
  );
}
