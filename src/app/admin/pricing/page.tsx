import { requireAdmin } from "@/lib/auth";
import { getLivePricing } from "@/lib/db";
import {
  MEMBERSHIP_PLAN_LIST,
  maxMonthlyRelocations,
} from "@/lib/membership-plans";
import { formatMoney, newLockTotal } from "@/lib/pricing";
import { AdminPricingForm } from "@/components/admin-pricing-form";

export const metadata = {
  title: "Admin · Pricing",
};

export default async function AdminPricingPage() {
  await requireAdmin();
  const pricing = await getLivePricing();
  const setupTotal = newLockTotal(pricing);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Pricing</h1>
      <p className="mt-2 text-sm text-slate">
        Membership tiers are fixed in code and match Stripe recurring prices.
        Edit one-time lockbox fees below.
      </p>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-fog">
          Owner membership tiers
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {MEMBERSHIP_PLAN_LIST.map((plan) => (
            <li
              key={plan.id}
              className="border border-steel/10 bg-loksy-white px-4 py-4"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-brass">
                {plan.name}
              </p>
              <p className="font-display mt-2 text-3xl font-bold text-ink">
                {formatMoney(plan.amount)}
                <span className="text-sm font-medium text-fog">/mo</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-steel">
                <li>
                  Up to {plan.maxActiveBoxes} active lockbox
                  {plan.maxActiveBoxes === 1 ? "" : "es"}
                </li>
                <li>
                  1 complimentary relocation / box / month
                  {plan.maxActiveBoxes > 1
                    ? ` (max ${maxMonthlyRelocations(plan)})`
                    : ""}
                </li>
                <li>{plan.audience}</li>
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-fog">
          Stripe env: STRIPE_PRICE_STARTER, STRIPE_PRICE_PROFESSIONAL,
          STRIPE_PRICE_BUSINESS (use price_… ids).
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-fog">
          One-time fees
        </h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="border border-steel/10 bg-loksy-white px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-fog">
              New lock total
            </dt>
            <dd className="font-display mt-1 text-2xl font-bold text-ink">
              {formatMoney(setupTotal)}
            </dd>
            <dd className="mt-1 text-sm text-slate">
              {formatMoney(pricing.lockboxAmount)} lockbox +{" "}
              {formatMoney(pricing.installFeeAmount)} install
            </dd>
          </div>
          <div className="border border-steel/10 bg-loksy-white px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-fog">
              Convert owned lockbox
            </dt>
            <dd className="font-display mt-1 text-2xl font-bold text-ink">
              {formatMoney(pricing.conversionFeeAmount)}
            </dd>
            <dd className="mt-1 text-sm text-slate">
              Members: conversion only. Non-members: + install fee.
            </dd>
          </div>
        </dl>
      </section>

      <AdminPricingForm
        lockboxAmount={pricing.lockboxAmount}
        installFeeAmount={pricing.installFeeAmount}
        conversionFeeAmount={pricing.conversionFeeAmount}
      />
    </div>
  );
}
