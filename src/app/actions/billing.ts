"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireOwnerForAction } from "@/lib/auth";
import {
  getLivePricing,
  ownerHasMembership,
  recordCheckoutPayment,
  setOwnerMembership,
} from "@/lib/db";
import { createOwnerCheckoutSession } from "@/lib/integrations/payments";
import {
  convertLockTotal,
  newLockTotal,
  type CheckoutKind,
} from "@/lib/pricing";

export type BillingActionState = {
  error?: string;
  sample?: boolean;
};

function parseCheckoutKind(raw: string): CheckoutKind {
  if (raw === "additional") return "additional";
  if (raw === "convert") return "convert";
  return "activation";
}

export async function startCheckout(
  _prev: BillingActionState,
  formData: FormData,
): Promise<BillingActionState> {
  const owner = await requireOwnerForAction();
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") || "http";
  const origin = host ? `${proto}://${host}` : "http://localhost:3000";

  const kind = parseCheckoutKind(String(formData.get("checkoutKind") || "activation"));
  const lockboxId = String(formData.get("lockboxId") || "").trim() || undefined;
  const hasMembership = await ownerHasMembership(owner.id);
  const pricing = await getLivePricing();

  const successParams = new URLSearchParams({ paid: "1" });
  if (kind === "additional" || kind === "convert") {
    successParams.set("fee", kind);
  }
  if (lockboxId) successParams.set("box", lockboxId);

  const cancelParams = new URLSearchParams({ canceled: "1" });
  if (kind === "additional") cancelParams.set("purchase", "additional");
  else if (kind === "convert") cancelParams.set("purchase", "convert");
  else if (lockboxId) cancelParams.set("purchase", "1");
  if (lockboxId) cancelParams.set("box", lockboxId);

  const result = await createOwnerCheckoutSession({
    ownerEmail: owner.email,
    ownerId: owner.id,
    successUrl: `${origin}/terminal/billing?${successParams.toString()}`,
    cancelUrl: `${origin}/terminal/billing?${cancelParams.toString()}`,
    kind,
    lockboxId,
    hasMembership,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  const lockTotal = newLockTotal(pricing);
  const amount =
    kind === "convert"
      ? convertLockTotal(hasMembership, pricing)
      : kind === "additional"
        ? lockTotal
        : lockTotal + pricing.subscriptionAmount;
  const description =
    kind === "convert"
      ? hasMembership
        ? pricing.conversionFeeLabel
        : `${pricing.conversionFeeLabel} + ${pricing.installFeeLabel}`
      : kind === "additional"
        ? `${pricing.lockboxLabel} + ${pricing.installFeeLabel}`
        : `${pricing.lockboxLabel} + ${pricing.installFeeLabel} + first month`;

  await recordCheckoutPayment({
    ownerId: owner.id,
    amount,
    description,
    method: result.mode === "sample" ? "sample" : "stripe",
    externalId: result.id,
    status: result.mode === "sample" ? "succeeded" : "pending",
  });

  if (kind === "activation" && result.mode === "sample") {
    await setOwnerMembership(owner.id, true);
  }

  redirect(result.url);
}
