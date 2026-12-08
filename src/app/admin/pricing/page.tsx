import { requireAdmin } from "@/lib/auth";
import { getLivePricing } from "@/lib/db";
import { formatMoney, newLockTotal } from "@/lib/pricing";
import { AdminPricingForm } from "@/components/admin-pricing-form";

export const metadata = {
  title: "Admin · Pricing",
};

export default async function AdminPricingPage() {
  await requireAdmin();
  const pricing = await getLivePricing();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Pricing</h1>
      <p className="mt-2 text-sm text-slate">
        Tier membership prices (Starter $10 / Professional $39 / Business $99)
        are fixed in code. Edit one-time fees below. The membership field is the
        Starter / “starting at” display amount only.
      </p>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="border border-steel/10 bg-loksy-white px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-fog">
            Memberships starting at
          </dt>
          <dd className="font-display mt-1 text-2xl font-bold text-ink">
            {formatMoney(pricing.subscriptionAmount)}
            <span className="text-sm font-medium text-fog">/mo</span>
          </dd>
        </div>
        <div className="border border-steel/10 bg-loksy-white px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-fog">
            New lock total
          </dt>
          <dd className="font-display mt-1 text-2xl font-bold text-ink">
            {formatMoney(newLockTotal(pricing))}
          </dd>
        </div>
      </dl>

      <AdminPricingForm
        membershipAmount={pricing.subscriptionAmount}
        lockboxAmount={pricing.lockboxAmount}
        installFeeAmount={pricing.installFeeAmount}
        conversionFeeAmount={pricing.conversionFeeAmount}
      />
    </div>
  );
}
