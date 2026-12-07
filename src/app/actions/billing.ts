"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireOwnerForAction } from "@/lib/auth";
import { recordCheckoutPayment } from "@/lib/db";
import { createOwnerCheckoutSession } from "@/lib/integrations/payments";
import { newLockTotal, PRICING, type CheckoutKind } from "@/lib/pricing";

export type BillingActionState = {
  error?: string;
  sample?: boolean;
};

export async function startCheckout(
  _prev: BillingActionState,
  formData: FormData,
): Promise<BillingActionState> {
  const owner = await requireOwnerForAction();
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") || "http";
  const origin = host ? `${proto}://${host}` : "http://localhost:3000";

  const rawKind = String(formData.get("checkoutKind") || "activation");
  const kind: CheckoutKind =
    rawKind === "additional" ? "additional" : "activation";
  const lockboxId = String(formData.get("lockboxId") || "").trim() || undefined;

  const successParams = new URLSearchParams({ paid: "1" });
  if (kind === "additional") successParams.set("fee", "additional");
  if (lockboxId) successParams.set("box", lockboxId);

  const cancelParams = new URLSearchParams({ canceled: "1" });
  if (kind === "additional") cancelParams.set("purchase", "additional");
  else if (lockboxId) cancelParams.set("purchase", "1");
  if (lockboxId) cancelParams.set("box", lockboxId);

  const result = await createOwnerCheckoutSession({
    ownerEmail: owner.email,
    ownerId: owner.id,
    successUrl: `${origin}/terminal/billing?${successParams.toString()}`,
    cancelUrl: `${origin}/terminal/billing?${cancelParams.toString()}`,
    kind,
    lockboxId,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  const lockTotal = newLockTotal();
  const amount =
    kind === "additional"
      ? lockTotal
      : lockTotal + PRICING.subscriptionAmount;
  const description =
    kind === "additional"
      ? `${PRICING.lockboxLabel} (${formatLockbox()}) + ${PRICING.installFeeLabel}`
      : `${PRICING.lockboxLabel} + ${PRICING.installFeeLabel} + first month`;

  await recordCheckoutPayment({
    ownerId: owner.id,
    amount,
    description,
    method: result.mode === "sample" ? "sample" : "stripe",
    externalId: result.id,
    status: result.mode === "sample" ? "succeeded" : "pending",
  });

  redirect(result.url);
}

function formatLockbox() {
  return `market value ${PRICING.lockboxAmount}`;
}
