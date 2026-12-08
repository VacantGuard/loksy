import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import {
  getLivePricing,
  getLockbox,
  getOpenInstallOrderForLockbox,
  getOwnerMembership,
  isOwnerLockboxPaid,
  listLockboxes,
  listOwnerPayments,
} from "@/lib/db";
import {
  DEFAULT_MEMBERSHIP_PLAN_ID,
  parseMembershipPlanId,
} from "@/lib/membership-plans";
import {
  convertLockTotal,
  formatMoney,
  newLockTotal,
  type CheckoutKind,
} from "@/lib/pricing";
import { getPaymentsConfig } from "@/lib/integrations/config";
import {
  fulfillCheckoutSession,
  retrieveCheckoutSession,
} from "@/lib/integrations/stripe-fulfill";
import { BillingCheckout } from "@/components/billing-checkout";
import { MembershipManage } from "@/components/membership-manage";

export const metadata = {
  title: "Billing",
};

/** URL query drives purchase/checkout messaging — allow blocking navigations. */
export const instant = false;

/** Prefer session_id from Stripe success URL; else recover from a pending payment. */
async function fulfillReturnedCheckout(input: {
  ownerId: string;
  sessionId?: string;
  paidFlag?: string;
  membershipFlag?: string;
}) {
  const wantsFulfill =
    input.paidFlag === "1" ||
    input.membershipFlag === "subscribed" ||
    Boolean(input.sessionId?.startsWith("cs_"));
  if (!wantsFulfill) return;

  let sessionId = input.sessionId?.trim() || "";
  if (!sessionId.startsWith("cs_")) {
    const pending = (await listOwnerPayments(input.ownerId))
      .filter((p) => p.status === "pending" && p.externalId?.startsWith("cs_"))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    sessionId = pending[0]?.externalId || "";
  }
  if (!sessionId.startsWith("cs_")) return;

  const session = await retrieveCheckoutSession(sessionId);
  if (!session) return;
  await fulfillCheckoutSession({ session, ownerId: input.ownerId });
}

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
    membership?: string;
    plan?: string;
    session_id?: string;
  }>;
}) {
  const owner = await requireOwner();
  const params = await searchParams;

  // Stripe success return (and recovery when webhook secret is missing).
  await fulfillReturnedCheckout({
    ownerId: owner.id,
    sessionId: params.session_id,
    paidFlag: params.paid,
    membershipFlag: params.membership,
  });

  // Paid locks only — unpaid reservations stay off the owned count.
  const boxes = await listLockboxes(owner.id);
  const boxCount = boxes.length;
  const payments = getPaymentsConfig();
  const [membership, pricing] = await Promise.all([
    getOwnerMembership(owner.id),
    getLivePricing(),
  ]);
  const hasMembership = membership.active;
  const defaultPlanId =
    parseMembershipPlanId(params.plan) ||
    membership.planId ||
    DEFAULT_MEMBERSHIP_PLAN_ID;

  let checkoutKind: CheckoutKind | null =
    params.purchase === "additional"
      ? "additional"
      : params.purchase === "convert"
        ? "convert"
        : params.purchase === "1"
          ? "activation"
          : null;

  const candidateBox = params.box
    ? await getLockbox(owner.id, params.box)
    : null;

  // Resume unpaid checkout even if purchase= was dropped from the URL.
  if (candidateBox && !checkoutKind) {
    const openOrder = await getOpenInstallOrderForLockbox(
      owner.id,
      candidateBox.id,
    );
    if (openOrder?.checkoutKind) {
      checkoutKind = openOrder.checkoutKind;
    } else if (!(await isOwnerLockboxPaid(owner.id, candidateBox.id))) {
      checkoutKind = "activation";
    }
  }

  const purchaseBox = candidateBox && checkoutKind ? candidateBox : null;

  const isConvert = checkoutKind === "convert";
  const dueNow = isConvert
    ? convertLockTotal(hasMembership, pricing)
    : newLockTotal(pricing);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">
        {purchaseBox
          ? isConvert
            ? "Convert owned lockbox"
            : "Purchase lockbox + install"
          : "Billing"}
      </h1>
      <p className="mt-2 text-sm text-slate">
        {purchaseBox
          ? isConvert
            ? hasMembership
              ? `Pay ${formatMoney(pricing.conversionFeeAmount)} to convert your lockbox — membership covers install.`
              : `Pay ${formatMoney(pricing.conversionFeeAmount)} conversion + ${formatMoney(pricing.installFeeAmount)} install (${formatMoney(dueNow)}). Membership would drop this to ${formatMoney(pricing.conversionFeeAmount)}.`
            : `Your lock is reserved — pay ${formatMoney(pricing.lockboxAmount)} for the lockbox (market value) plus ${formatMoney(pricing.installFeeAmount)} install (${formatMoney(dueNow)}). Membership is optional at checkout.`
          : `New locks: ${formatMoney(newLockTotal(pricing))}. Convert your own lockbox: ${formatMoney(pricing.conversionFeeAmount)} with membership, or ${formatMoney(convertLockTotal(false, pricing))} without.`}
      </p>

      <p className="mt-4 text-sm text-steel">
        You currently own{" "}
        <strong className="font-display text-lg text-ink">{boxCount}</strong>{" "}
        virtual lock{boxCount === 1 ? "" : "s"}.         Membership:{" "}
        <strong className="text-ink">
          {membership.active
            ? membership.cancelAtPeriodEnd
              ? "active (cancels at period end)"
              : "active · auto-renews"
            : "not subscribed"}
        </strong>
        .
      </p>

      {purchaseBox ? (
        <div className="mt-6 border border-lake/25 bg-lake/5 px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-lake">
            {isConvert ? "Conversion ready" : "New lock ready for purchase"}
          </p>
          <p className="mt-1 font-semibold text-ink">{purchaseBox.label}</p>
          <p className="mt-1 text-sm text-slate">
            {purchaseBox.addressLine1}, {purchaseBox.city}, {purchaseBox.state}{" "}
            {purchaseBox.zip}
          </p>
          <ul className="mt-3 space-y-1 text-sm text-steel">
            {isConvert ? (
              <>
                <li>
                  Conversion fee:{" "}
                  <strong>{formatMoney(pricing.conversionFeeAmount)}</strong>
                </li>
                {!hasMembership ? (
                  <li>
                    Install fee:{" "}
                    <strong>{formatMoney(pricing.installFeeAmount)}</strong>
                  </li>
                ) : (
                  <li>Install: included with membership</li>
                )}
              </>
            ) : (
              <>
                <li>
                  Lockbox (market value):{" "}
                  <strong>{formatMoney(pricing.lockboxAmount)}</strong>
                </li>
                <li>
                  Install fee:{" "}
                  <strong>{formatMoney(pricing.installFeeAmount)}</strong>
                </li>
              </>
            )}
            <li>
              Lockbox + install: <strong>{formatMoney(dueNow)}</strong>
              {!hasMembership && !isConvert
                ? " · membership optional below"
                : ""}
              {payments.configured
                ? ""
                : " (sample checkout until Stripe is connected)"}
            </li>
          </ul>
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
            ? "Sample checkout completed — your virtual lock is now in the terminal (no charge; Stripe not connected)."
            : "Payment received — your virtual lock is added to the terminal once the charge confirms."}
        </p>
      ) : null}
      {params.canceled ? (
        <p className="mt-4 rounded-md border border-steel/15 bg-mist/40 px-3 py-2 text-sm text-steel">
          Checkout canceled — the virtual lock is reserved until you complete
          payment; it will not appear in your terminal until then.
        </p>
      ) : null}
      {params.membership === "subscribed" ? (
        <p className="mt-4 rounded-md border border-ok/20 bg-ok/10 px-3 py-2 text-sm text-ok">
          Membership subscribed — Stripe will auto-charge monthly
          {params.checkout === "sample" ? " (sample mode, no live charge)" : ""}.
        </p>
      ) : null}
      {params.membership === "canceled" ? (
        <p className="mt-4 rounded-md border border-steel/15 bg-mist/40 px-3 py-2 text-sm text-steel">
          Membership checkout canceled — you can subscribe anytime.
        </p>
      ) : null}

      {purchaseBox ? (
        <BillingCheckout
          paymentsConfigured={payments.configured}
          checkoutKind={checkoutKind || "activation"}
          lockboxId={purchaseBox.id}
          hasMembership={hasMembership}
          defaultPlanId={defaultPlanId}
          pricing={{
            lockboxAmount: pricing.lockboxAmount,
            installFeeAmount: pricing.installFeeAmount,
            conversionFeeAmount: pricing.conversionFeeAmount,
            subscriptionPeriod: pricing.subscriptionPeriod,
            subscriptionLabel: pricing.subscriptionLabel,
          }}
        />
      ) : null}

      <MembershipManage
        active={membership.active}
        cancelAtPeriodEnd={membership.cancelAtPeriodEnd}
        planId={membership.planId}
        planName={membership.planName}
        amount={membership.planAmount}
        period={pricing.subscriptionPeriod}
        maxActiveBoxes={membership.maxActiveBoxes}
        activeBoxCount={membership.activeBoxCount}
        periodKey={membership.periodKey}
        paymentsConfigured={payments.configured}
        purchaseMode={Boolean(purchaseBox)}
      />

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="border border-steel/10 bg-loksy-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            {pricing.lockboxLabel}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-ink">
            {formatMoney(pricing.lockboxAmount)}
          </p>
          <p className="mt-2 text-sm text-slate">{pricing.lockboxNote}</p>
        </div>
        <div className="border border-steel/10 bg-loksy-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            {pricing.installFeeLabel}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-ink">
            {formatMoney(pricing.installFeeAmount)}
          </p>
          <p className="mt-2 text-sm text-slate">{pricing.installFeeNote}</p>
        </div>
        <div className="border border-steel/10 bg-loksy-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            {pricing.conversionFeeLabel}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-ink">
            {formatMoney(pricing.conversionFeeAmount)}
          </p>
          <p className="mt-2 text-sm text-slate">{pricing.conversionFeeNote}</p>
        </div>
        <div className="border border-steel/10 bg-loksy-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            {pricing.subscriptionLabel}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-ink">
            {formatMoney(pricing.subscriptionAmount)}
            <span className="text-base font-medium text-fog">
              /{pricing.subscriptionPeriod}+
            </span>
          </p>
          <p className="mt-2 text-sm text-slate">{pricing.subscriptionNote}</p>
          <p className="mt-2 text-sm text-steel">
            Tiers: Starter $10 · Professional $39 · Business $99
          </p>
          <p className="mt-4 text-sm text-steel">
            Stripe:{" "}
            <strong>{payments.configured ? "Connected" : "Not connected"}</strong>
          </p>
        </div>
      </div>

      {!purchaseBox ? (
        <BillingCheckout
          paymentsConfigured={payments.configured}
          checkoutKind={checkoutKind || "activation"}
          lockboxId={undefined}
          hasMembership={hasMembership}
          defaultPlanId={defaultPlanId}
          pricing={{
            lockboxAmount: pricing.lockboxAmount,
            installFeeAmount: pricing.installFeeAmount,
            conversionFeeAmount: pricing.conversionFeeAmount,
            subscriptionPeriod: pricing.subscriptionPeriod,
            subscriptionLabel: pricing.subscriptionLabel,
          }}
        />
      ) : null}

      <p className="mt-4 text-sm text-fog">Signed in as {owner.email}</p>
    </div>
  );
}
