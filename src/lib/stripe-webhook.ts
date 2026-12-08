import "server-only";

import { createHmac, timingSafeEqual } from "crypto";

const MAX_AGE_SECONDS = 60 * 5;

/**
 * Verify Stripe-Signature (t=,v1=) per Stripe docs.
 * Returns true only when a v1 HMAC matches the payload.
 */
export function verifyStripeWebhookSignature(input: {
  payload: string;
  signatureHeader: string | null;
  secret: string;
  nowSeconds?: number;
}): boolean {
  const header = input.signatureHeader?.trim();
  if (!header || !input.secret) return false;

  const parts = Object.fromEntries(
    header.split(",").map((piece) => {
      const [k, ...rest] = piece.trim().split("=");
      return [k, rest.join("=")];
    }),
  ) as Record<string, string>;

  const timestamp = parts.t;
  const v1 = parts.v1;
  if (!timestamp || !v1 || !/^\d+$/.test(timestamp)) return false;

  const now = input.nowSeconds ?? Math.floor(Date.now() / 1000);
  const age = Math.abs(now - Number(timestamp));
  if (age > MAX_AGE_SECONDS) return false;

  const expected = createHmac("sha256", input.secret)
    .update(`${timestamp}.${input.payload}`, "utf8")
    .digest("hex");

  try {
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(v1, "utf8");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
