"use client";

import { useActionState } from "react";
import {
  cancelMembership,
  startMembershipSubscribe,
  type BillingActionState,
} from "@/app/actions/billing";
import { formatMoney } from "@/lib/pricing";

export function MembershipManage({
  active,
  cancelAtPeriodEnd,
  amount,
  period,
  paymentsConfigured,
}: {
  active: boolean;
  cancelAtPeriodEnd: boolean;
  amount: number;
  period: string;
  paymentsConfigured: boolean;
}) {
  const [subState, subAction, subPending] = useActionState<
    BillingActionState,
    FormData
  >(startMembershipSubscribe, {});
  const [cancelState, cancelAction, cancelPending] = useActionState<
    BillingActionState,
    FormData
  >(cancelMembership, {});

  const statusLabel = !active
    ? "Not subscribed"
    : cancelAtPeriodEnd
      ? "Active · cancels at period end"
      : "Active · auto-renews monthly";

  return (
    <section className="mt-8 border border-steel/10 bg-loksy-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            Membership
          </p>
          <h2 className="mt-1 text-lg font-semibold text-ink">
            {formatMoney(amount)}/{period}
          </h2>
          <p className="mt-2 text-sm text-slate">
            Auto-charged every month for free relocations, $5 conversions, and
            owner terminal access.{" "}
            {paymentsConfigured
              ? "Stripe handles the recurring charge."
              : "Sample mode until Stripe is connected — subscribe toggles membership locally."}
          </p>
        </div>
        <span
          className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
            active ? "status-active" : "bg-mist text-steel"
          }`}
        >
          {statusLabel}
        </span>
      </div>

      {subState.error || cancelState.error ? (
        <p className="mt-3 text-sm text-danger" role="alert">
          {subState.error || cancelState.error}
        </p>
      ) : null}
      {subState.ok || cancelState.ok ? (
        <p className="mt-3 text-sm text-ok" role="status">
          {subState.ok || cancelState.ok}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-3">
        {!active || cancelAtPeriodEnd ? (
          <form action={subAction}>
            <button
              type="submit"
              className="btn-primary"
              disabled={subPending || cancelPending}
            >
              {subPending
                ? cancelAtPeriodEnd
                  ? "Resuming…"
                  : "Starting…"
                : cancelAtPeriodEnd
                  ? "Keep membership · resume auto-renew"
                  : paymentsConfigured
                    ? `Subscribe · ${formatMoney(amount)}/${period}`
                    : `Sample subscribe · ${formatMoney(amount)}/${period}`}
            </button>
          </form>
        ) : null}

        {active && !cancelAtPeriodEnd ? (
          <form action={cancelAction}>
            <button
              type="submit"
              className="rounded-md border border-steel/15 px-4 py-2 text-sm text-steel hover:bg-mist/60"
              disabled={subPending || cancelPending}
            >
              {cancelPending ? "Canceling…" : "Unsubscribe"}
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
