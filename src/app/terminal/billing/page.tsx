import { requireOwner } from "@/lib/auth";
import { listLockboxes } from "@/lib/db";
import { formatMoney, PRICING } from "@/lib/pricing";
import { getPaymentsConfig } from "@/lib/integrations/config";
import { BillingCheckout } from "@/components/billing-checkout";

export const metadata = {
  title: "Billing",
};

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string; canceled?: string; checkout?: string }>;
}) {
  const owner = await requireOwner();
  const params = await searchParams;
  const boxes = await listLockboxes(owner.id);
  const activeOrOrdered = boxes.length;
  const payments = getPaymentsConfig();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Billing</h1>
      <p className="mt-2 text-sm text-slate">
        Flat fee per install plus a monthly owner subscription. Dollar amounts are
        placeholders until pricing is finalized.
      </p>

      {params.paid || params.checkout === "sample" ? (
        <p className="mt-4 rounded-md border border-ok/20 bg-ok/10 px-3 py-2 text-sm text-ok">
          {params.checkout === "sample"
            ? "Sample checkout completed — no charge (Stripe not connected)."
            : "Payment flow returned successfully."}
        </p>
      ) : null}
      {params.canceled ? (
        <p className="mt-4 rounded-md border border-steel/15 bg-mist/40 px-3 py-2 text-sm text-steel">
          Checkout canceled.
        </p>
      ) : null}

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
            Stripe:{" "}
            <strong>{payments.configured ? "Connected" : "Not connected"}</strong>
            {payments.configured && !payments.pricesConfigured
              ? " — using one-time placeholder amount until Price IDs are set."
              : null}
          </p>
        </div>
      </div>

      <BillingCheckout paymentsConfigured={payments.configured} />

      <p className="mt-4 text-sm text-fog">Signed in as {owner.email}</p>
    </div>
  );
}
