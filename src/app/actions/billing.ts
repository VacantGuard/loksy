"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireOwnerForAction } from "@/lib/auth";
import { recordCheckoutPayment } from "@/lib/db";
import { createOwnerCheckoutSession } from "@/lib/integrations/payments";
import { PRICING } from "@/lib/pricing";

export type BillingActionState = {
  error?: string;
  sample?: boolean;
};

export async function startCheckout(
  _prev: BillingActionState,
  _formData: FormData,
): Promise<BillingActionState> {
  const owner = await requireOwnerForAction();
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") || "http";
  const origin = host ? `${proto}://${host}` : "http://localhost:3000";

  const result = await createOwnerCheckoutSession({
    ownerEmail: owner.email,
    ownerId: owner.id,
    successUrl: `${origin}/terminal/billing?paid=1`,
    cancelUrl: `${origin}/terminal/billing?canceled=1`,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  const amount = PRICING.flatFeeAmount + PRICING.subscriptionAmount;
  await recordCheckoutPayment({
    ownerId: owner.id,
    amount,
    description: `${PRICING.flatFeeLabel} + first month`,
    method: result.mode === "sample" ? "sample" : "stripe",
    externalId: result.id,
    status: result.mode === "sample" ? "succeeded" : "pending",
  });

  redirect(result.url);
}
