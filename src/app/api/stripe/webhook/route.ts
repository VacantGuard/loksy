import { NextResponse } from "next/server";
import { getPaymentsConfig } from "@/lib/integrations/config";

/**
 * Stripe webhook endpoint.
 * Full signature verification needs STRIPE_WEBHOOK_SECRET + raw body handling.
 * Until connected, acknowledges and logs for local plumbing checks.
 */
export async function POST(request: Request) {
  const config = getPaymentsConfig();
  const payload = await request.text();

  if (!config.webhookSecret) {
    console.info("[loksy:stripe:webhook:sample]", {
      bytes: payload.length,
      note: "STRIPE_WEBHOOK_SECRET not set — acknowledging only",
    });
    return NextResponse.json({ received: true, mode: "sample" });
  }

  // Live verification can be added with stripe.webhooks.constructEvent once
  // the stripe SDK is introduced. For now accept and log event type if JSON.
  try {
    const event = JSON.parse(payload) as { type?: string; id?: string };
    console.info("[loksy:stripe:webhook]", {
      id: event.id,
      type: event.type,
    });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  return NextResponse.json({ received: true, mode: "live-unverified" });
}
