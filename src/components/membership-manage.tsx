"use client";

import { useActionState, useState } from "react";
import {
  cancelMembership,
  startMembershipSubscribe,
  upgradeMembership,
  type BillingActionState,
} from "@/app/actions/billing";
import {
  MEMBERSHIP_PLAN_LIST,
  getMembershipPlan,
  upgradePlansFrom,
  type MembershipPlanId,
} from "@/lib/membership-plans";
import { formatMoney } from "@/lib/pricing";

export function MembershipManage({
  active,
  cancelAtPeriodEnd,
  planId,
  planName,
  amount,
  period,
  maxActiveBoxes,
  activeBoxCount,
  periodKey,
  paymentsConfigured,
  /** During lockbox purchase, plan picks live in checkout — no Stripe subscribe redirect. */
  purchaseMode = false,
}: {
  active: boolean;
  cancelAtPeriodEnd: boolean;
  planId: MembershipPlanId;
  planName: string;
  amount: number;
  period: string;
  maxActiveBoxes: number;
  activeBoxCount: number;
  periodKey: string;
  paymentsConfigured: boolean;
  purchaseMode?: boolean;
}) {
  const [subState, subAction, subPending] = useActionState<
    BillingActionState,
    FormData
  >(startMembershipSubscribe, {});
  const [cancelState, cancelAction, cancelPending] = useActionState<
    BillingActionState,
    FormData
  >(cancelMembership, {});
  const [upgradeState, upgradeAction, upgradePending] = useActionState<
    BillingActionState,
    FormData
  >(upgradeMembership, {});
  const [selectedPlanId, setSelectedPlanId] =
    useState<MembershipPlanId>(planId);
  const selected = getMembershipPlan(selectedPlanId);
  const upgrades = upgradePlansFrom(planId);
  const canUpgrade =
    active && !cancelAtPeriodEnd && upgrades.length > 0;
  const defaultUpgradeId = upgrades[0]?.id ?? planId;
  const [upgradePlanId, setUpgradePlanId] =
    useState<MembershipPlanId>(defaultUpgradeId);
  const upgradeSelected = getMembershipPlan(upgradePlanId);

  const statusLabel = !active
    ? "Not subscribed"
    : cancelAtPeriodEnd
      ? "Active · cancels at period end"
      : "Active · auto-renews monthly";

  const actionError =
    subState.error || cancelState.error || upgradeState.error;
  const actionOk = subState.ok || cancelState.ok || upgradeState.ok;
  const busy = subPending || cancelPending || upgradePending;

  // Lockbox purchase already includes membership in Due now — avoid a second
  // Subscribe CTA that opens a separate Stripe subscription checkout.
  if (purchaseMode && !active) {
    return (
      <section className="mt-8 border border-steel/10 bg-loksy-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-fog">
              Membership
            </p>
            <h2 className="mt-1 text-lg font-semibold text-ink">
              Optional at checkout
            </h2>
            <p className="mt-2 text-sm text-slate">
              Add Starter, Professional, or Business in Complete purchase below
              — it increases Due now instead of opening a separate Stripe
              subscription.
            </p>
          </div>
          <span className="inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide bg-mist text-steel">
            Not subscribed
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-8 border border-steel/10 bg-loksy-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            Membership
          </p>
          <h2 className="mt-1 text-lg font-semibold text-ink">
            {active
              ? `${planName} · ${formatMoney(amount)}/${period}`
              : "Owner membership"}
          </h2>
          <p className="mt-2 text-sm text-slate">
            Per owner account. 1 complimentary relocation per active lockbox per
            billing month. New lockbox setup is separate.{" "}
            {paymentsConfigured
              ? "Stripe handles the recurring charge."
              : "Sample mode until Stripe is connected — subscribe toggles membership locally."}
          </p>
          {active ? (
            <p className="mt-2 text-sm text-steel">
              {activeBoxCount} of {maxActiveBoxes} active lockboxes · period{" "}
              {periodKey}
            </p>
          ) : null}
        </div>
        <span
          className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
            active ? "status-active" : "bg-mist text-steel"
          }`}
        >
          {statusLabel}
        </span>
      </div>

      {actionError ? (
        <p className="mt-3 text-sm text-danger" role="alert">
          {actionError}
        </p>
      ) : null}
      {actionOk ? (
        <p className="mt-3 text-sm text-ok" role="status">
          {actionOk}
        </p>
      ) : null}

      {!active || cancelAtPeriodEnd ? (
        <fieldset className="mt-4 space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-fog">
            {cancelAtPeriodEnd ? "Keep plan" : "Choose a plan"}
          </legend>
          {MEMBERSHIP_PLAN_LIST.map((item) => (
            <label
              key={item.id}
              className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 ${
                selectedPlanId === item.id
                  ? "border-lake/40 bg-lake/5"
                  : "border-steel/10"
              }`}
            >
              <input
                type="radio"
                className="mt-1"
                name="membershipPlanPicker"
                checked={selectedPlanId === item.id}
                onChange={() => setSelectedPlanId(item.id)}
                disabled={Boolean(active && cancelAtPeriodEnd)}
              />
              <span className="text-sm text-steel">
                <span className="font-semibold text-ink">
                  {item.name} · {formatMoney(item.amount)}/{period}
                </span>
                <span className="mt-0.5 block text-fog">
                  Up to {item.maxActiveBoxes} boxes · {item.audience}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : null}

      {canUpgrade ? (
        <fieldset className="mt-4 space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-fog">
            Upgrade plan
          </legend>
          <p className="text-sm text-slate">
            Move up for more active lockboxes. Stripe prorates the difference
            when payments are connected.
          </p>
          {upgrades.map((item) => (
            <label
              key={item.id}
              className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 ${
                upgradePlanId === item.id
                  ? "border-lake/40 bg-lake/5"
                  : "border-steel/10"
              }`}
            >
              <input
                type="radio"
                className="mt-1"
                name="membershipUpgradePicker"
                checked={upgradePlanId === item.id}
                onChange={() => setUpgradePlanId(item.id)}
              />
              <span className="text-sm text-steel">
                <span className="font-semibold text-ink">
                  {item.name} · {formatMoney(item.amount)}/{period}
                </span>
                <span className="mt-0.5 block text-fog">
                  Up to {item.maxActiveBoxes} boxes · {item.audience}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-3">
        {!active || cancelAtPeriodEnd ? (
          <form action={subAction}>
            <input
              type="hidden"
              name="membershipPlanId"
              value={selectedPlanId}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={busy}
            >
              {subPending
                ? cancelAtPeriodEnd
                  ? "Resuming…"
                  : "Starting…"
                : cancelAtPeriodEnd
                  ? "Keep membership · resume auto-renew"
                  : paymentsConfigured
                    ? `Subscribe · ${formatMoney(selected.amount)}/${period}`
                    : `Sample subscribe · ${formatMoney(selected.amount)}/${period}`}
            </button>
          </form>
        ) : null}

        {canUpgrade ? (
          <form action={upgradeAction}>
            <input
              type="hidden"
              name="membershipPlanId"
              value={upgradePlanId}
            />
            <button type="submit" className="btn-primary" disabled={busy}>
              {upgradePending
                ? "Upgrading…"
                : `Upgrade to ${upgradeSelected.name} · ${formatMoney(upgradeSelected.amount)}/${period}`}
            </button>
          </form>
        ) : null}

        {active && !cancelAtPeriodEnd ? (
          <form action={cancelAction}>
            <button
              type="submit"
              className="rounded-md border border-steel/15 px-4 py-2 text-sm text-steel hover:bg-mist/60"
              disabled={busy}
            >
              {cancelPending ? "Canceling…" : "Unsubscribe"}
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
