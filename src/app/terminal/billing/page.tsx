import { requireOwner } from "@/lib/auth";
import { listLockboxes } from "@/lib/db";
import { formatMoney, PRICING } from "@/lib/pricing";

export const metadata = {
  title: "Billing",
};

export default async function BillingPage() {
  const owner = await requireOwner();
  const boxes = await listLockboxes(owner.id);
  const activeOrOrdered = boxes.length;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Billing</h1>
      <p className="mt-2 text-sm text-slate">
        Flat fee per install plus a monthly owner subscription. Dollar amounts are
        placeholders until pricing is finalized.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="border border-steel/10 bg-loksy-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            {PRICING.flatFeeLabel}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-ink">
            {formatMoney(PRICING.flatFeeAmount)}
          </p>
          <p className="mt-2 text-sm text-slate">{PRICING.flatFeeNote}</p>
          <p className="mt-4 text-sm text-steel">
            Estimated for {activeOrOrdered} lockbox
            {activeOrOrdered === 1 ? "" : "es"}:{" "}
            <strong>
              {formatMoney(PRICING.flatFeeAmount * Math.max(activeOrOrdered, 1))}
            </strong>{" "}
            <span className="text-fog">(placeholder math)</span>
          </p>
        </div>
        <div className="border border-steel/10 bg-loksy-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            {PRICING.subscriptionLabel}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-ink">
            {formatMoney(PRICING.subscriptionAmount)}
            <span className="text-base font-medium text-fog">
              /{PRICING.subscriptionPeriod}
            </span>
          </p>
          <p className="mt-2 text-sm text-slate">{PRICING.subscriptionNote}</p>
          <p className="mt-4 text-sm text-steel">
            Status: <strong>Not connected</strong> — payment provider placeholder.
          </p>
        </div>
      </div>

      <div className="mt-8 border border-dashed border-steel/20 px-5 py-6 text-sm text-slate">
        <p className="font-semibold text-ink">Coming next</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Stripe (or similar) checkout for flat fee + subscription</li>
          <li>Invoices and payment history</li>
          <li>Final published dollar amounts</li>
        </ul>
        <p className="mt-3 text-fog">Signed in as {owner.email}</p>
      </div>
    </div>
  );
}
