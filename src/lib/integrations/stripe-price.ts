import "server-only";

/**
 * Stripe Checkout `line_items[].price` needs a Price id (`price_…`).
 * Operators sometimes paste a Product id (`prod_…`) into env — resolve that
 * to the product's default price so subscribe/checkout still work.
 */
export async function resolveStripePriceId(
  secretKey: string,
  rawId: string,
): Promise<{ ok: true; priceId: string } | { ok: false; error: string }> {
  const id = rawId.trim();
  if (!id) {
    return { ok: false, error: "Missing Stripe price id." };
  }
  if (id.startsWith("price_")) {
    return { ok: true, priceId: id };
  }

  if (!id.startsWith("prod_")) {
    return {
      ok: false,
      error: `Invalid Stripe id "${id}". Use a Price id (price_…), not a Product id (prod_…).`,
    };
  }

  try {
    const productRes = await fetch(
      `https://api.stripe.com/v1/products/${encodeURIComponent(id)}`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
        cache: "no-store",
      },
    );
    const product = (await productRes.json().catch(() => ({}))) as {
      default_price?: string | { id?: string } | null;
      error?: { message?: string };
    };

    if (!productRes.ok) {
      return {
        ok: false,
        error:
          product.error?.message ||
          `Could not load Stripe product ${id} (${productRes.status}).`,
      };
    }

    const defaultPrice =
      typeof product.default_price === "string"
        ? product.default_price
        : product.default_price?.id;

    if (defaultPrice?.startsWith("price_")) {
      return { ok: true, priceId: defaultPrice };
    }

    const listRes = await fetch(
      `https://api.stripe.com/v1/prices?product=${encodeURIComponent(id)}&active=true&limit=1`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
        cache: "no-store",
      },
    );
    const list = (await listRes.json().catch(() => ({}))) as {
      data?: Array<{ id?: string }>;
      error?: { message?: string };
    };

    const first = list.data?.[0]?.id;
    if (listRes.ok && first?.startsWith("price_")) {
      return { ok: true, priceId: first };
    }

    return {
      ok: false,
      error: `Stripe product ${id} has no active default price. Create a price in Stripe and set STRIPE_PRICE_* to the price_… id.`,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Could not resolve Stripe product to a price.",
    };
  }
}
