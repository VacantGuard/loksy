import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { getLockbox, listLockboxes } from "@/lib/db";
import { formatMoney, PRICING, type CheckoutKind } from "@/lib/pricing";
import { getPaymentsConfig } from "@/lib/integrations/config";
import { BillingCheckout } from "@/components/billing-checkout";

export const metadata = {
  title: "Billing",
};

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{
    paid?: string;
    canceled?: string;
    checkout?: string;
    purchase?: string;
    box?: string;
    fee?: string;
  }>;
}) {
  const owner = await requireOwner();
  const params = await searchParams;
  const boxes = await listLockboxes(owner.id);
  const boxCount = boxes.length;
  const payments = getPaymentsConfig();

  const checkoutKind: CheckoutKind | null =
    params.purchase === "additional"
      ? "additional"
      : params.purchase === "1"
        ? "activation"
        : null;

  const purchaseBox =
    params.box && checkoutKind
      ? await getLockbox(owner.id, params.box)
      : null;

  const isAdditional = checkoutKind === "additional";
  const dueNow = isAdditional
    ? PRICING.additionalBoxAmount
    : PRICING.flatFeeAmount;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">
        {purchaseBox
          ? isAdditional
            ? "Additional lock fee"
            : "Purchase virtual lock"
          : "Billing"}
      </h1>
      <p className="mt-2 text-sm text-slate">
        {purchaseBox
          ? isAdditional
            ? "Your new lock is reserved — pay the one-time $50 fee to add it to your account."
            : "Your new lock is reserved — complete purchase to keep it live on your account."
          : "First lock uses activation pricing; each new lock is $50. Membership includes free relocation of locks you already own."}
      </p>

      <p className="mt-4 text-sm text-steel">
        You currently own{" "}
        <strong className="font-display text-lg text-ink">{boxCount}</strong>{" "}
        virtual lock{boxCount === 1 ? "" : "s"}.
      </p>

      {purchaseBox ? (
        <div className="mt-6 border border-lake/25 bg-lake/5 px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-lake">
            {isAdditional ? "Additional lock ready" : "New lock ready for purchase"}
          </p>
          <p className="mt-1 font-semibold text-ink">{purchaseBox.label}</p>
          <p className="mt-1 text-sm text-slate">
            {purchaseBox.addressLine1}, {purchaseBox.city}, {purchaseBox.state}{" "}
            {purchaseBox.zip}
          </p>
          <p className="mt-3 text-sm text-steel">
            Due now: <strong>{formatMoney(dueNow)}</strong>
            {isAdditional
              ? " additional lock fee"
              : " activation"}
            {payments.configured
              ? ""
              : " (sample checkout until Stripe is connected)"}
          </p>
          <Link
            href={`/terminal/boxes/${purchaseBox.id}`}
            className="mt-3 inline-block text-sm text-lake hover:underline"
          >
            View lock details
          </Link>
        </div>
      ) : null}

      {params.paid || params.checkout === "sample" ? (
        <p className="mt-4 rounded-md border border-ok/20 bg-ok/10 px-3 py-2 text-sm text-ok">
          {params.checkout === "sample"
            ? params.fee === "additional"
              ? "Sample $50 additional-lock fee completed — no charge (Stripe not connected)."
              : "Sample checkout completed — no charge (Stripe not connected)."
            : "Payment flow returned successfully."}
        </p>
      ) : null}
      {params.canceled ? (
        <p className="mt-4 rounded-md border border-steel/15 bg-mist/40 px-3 py-2 text-sm text-steel">
          Checkout canceled — your lock stays on the account; you can pay anytime.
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
        </div>
        <div className="border border-steel/10 bg-loksy-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            {PRICING.additionalBoxLabel}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-ink">
            {formatMoney(PRICING.additionalBoxAmount)}
          </p>
          <p className="mt-2 text-sm text-slate">{PRICING.additionalBoxNote}</p>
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
        <div className="border border-steel/10 bg-loksy-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            {PRICING.relocationBenefitLabel}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-ink">Included</p>
          <p className="mt-2 text-sm text-slate">{PRICING.relocationBenefitNote}</p>
        </div>
      </div>

      <BillingCheckout
        paymentsConfigured={payments.configured}
        checkoutKind={checkoutKind || "activation"}
        lockboxId={purchaseBox?.id}
      />

      <p className="mt-4 text-sm text-fog">Signed in as {owner.email}</p>
    </div>
  );
}
