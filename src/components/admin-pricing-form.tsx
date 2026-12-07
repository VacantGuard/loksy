"use client";

import { useActionState } from "react";
import {
  saveAdminPricing,
  type PricingActionState,
} from "@/app/actions/admin";
import { formatMoney, PRICING } from "@/lib/pricing";

export function AdminPricingForm({
  membershipAmount,
  lockboxAmount,
  installFeeAmount,
  conversionFeeAmount,
}: {
  membershipAmount: number;
  lockboxAmount: number;
  installFeeAmount: number;
  conversionFeeAmount: number;
}) {
  const [state, action, pending] = useActionState<
    PricingActionState,
    FormData
  >(saveAdminPricing, {});

  return (
    <form action={action} className="mt-8 max-w-xl space-y-5">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Membership / month
        </span>
        <div className="flex items-center gap-2">
          <span className="text-sm text-fog">$</span>
          <input
            className="input-field"
            type="number"
            name="membershipAmount"
            min={0}
            step={1}
            defaultValue={membershipAmount}
            required
          />
        </div>
        <span className="mt-1 block text-xs text-fog">
          Default {formatMoney(PRICING.subscriptionAmount)}/mo
        </span>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Lockbox (market value)
        </span>
        <div className="flex items-center gap-2">
          <span className="text-sm text-fog">$</span>
          <input
            className="input-field"
            type="number"
            name="lockboxAmount"
            min={0}
            step={1}
            defaultValue={lockboxAmount}
            required
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Install fee
        </span>
        <div className="flex items-center gap-2">
          <span className="text-sm text-fog">$</span>
          <input
            className="input-field"
            type="number"
            name="installFeeAmount"
            min={0}
            step={1}
            defaultValue={installFeeAmount}
            required
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Convert owned lockbox
        </span>
        <div className="flex items-center gap-2">
          <span className="text-sm text-fog">$</span>
          <input
            className="input-field"
            type="number"
            name="conversionFeeAmount"
            min={0}
            step={1}
            defaultValue={conversionFeeAmount}
            required
          />
        </div>
        <span className="mt-1 block text-xs text-fog">
          Members pay this only; non-members also pay the install fee.
        </span>
      </label>

      {state.error ? (
        <p className="text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p className="text-sm text-ok" role="status">
          {state.ok}
        </p>
      ) : null}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Saving…" : "Save pricing"}
      </button>
    </form>
  );
}
