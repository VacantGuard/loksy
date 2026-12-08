import "server-only";

export type IntegrationId = "email" | "sms" | "payments" | "database";

function getTursoStatus() {
  const url = process.env.TURSO_DATABASE_URL?.trim() || "";
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || "";
  const missing: string[] = [];
  if (!url) missing.push("TURSO_DATABASE_URL");
  if (!authToken) missing.push("TURSO_AUTH_TOKEN");
  return { configured: missing.length === 0, missing };
}

export type IntegrationStatus = {
  id: IntegrationId;
  label: string;
  provider: string;
  configured: boolean;
  missing: string[];
  note: string;
};

function present(value: string | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

export function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || "";
  const from = process.env.EMAIL_FROM?.trim() || "Loksy <onboarding@resend.dev>";
  const missing: string[] = [];
  if (!present(apiKey)) missing.push("RESEND_API_KEY");
  return {
    apiKey,
    from,
    configured: missing.length === 0,
    missing,
  };
}

export function getSmsConfig() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim() || "";
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim() || "";
  const from = process.env.TWILIO_FROM_NUMBER?.trim() || "";
  const missing: string[] = [];
  if (!present(accountSid)) missing.push("TWILIO_ACCOUNT_SID");
  if (!present(authToken)) missing.push("TWILIO_AUTH_TOKEN");
  if (!present(from)) missing.push("TWILIO_FROM_NUMBER");
  return {
    accountSid,
    authToken,
    from,
    configured: missing.length === 0,
    missing,
  };
}

export function getPaymentsConfig() {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim() || "";
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || "";
  const flatFeePriceId = process.env.STRIPE_PRICE_FLAT_FEE?.trim() || "";
  const subscriptionPriceId = process.env.STRIPE_PRICE_SUBSCRIPTION?.trim() || "";
  const starterPriceId =
    process.env.STRIPE_PRICE_STARTER?.trim() || subscriptionPriceId;
  const professionalPriceId =
    process.env.STRIPE_PRICE_PROFESSIONAL?.trim() || "";
  const businessPriceId = process.env.STRIPE_PRICE_BUSINESS?.trim() || "";
  const missing: string[] = [];
  if (!present(secretKey)) missing.push("STRIPE_SECRET_KEY");
  return {
    secretKey,
    webhookSecret,
    flatFeePriceId,
    subscriptionPriceId,
    starterPriceId,
    professionalPriceId,
    businessPriceId,
    configured: missing.length === 0,
    missing,
    pricesConfigured: present(flatFeePriceId) && present(subscriptionPriceId),
  };
}

export function listIntegrationStatuses(): IntegrationStatus[] {
  const email = getEmailConfig();
  const sms = getSmsConfig();
  const payments = getPaymentsConfig();
  const database = getTursoStatus();

  return [
    {
      id: "email",
      label: "Email",
      provider: "Resend",
      configured: email.configured,
      missing: email.missing,
      note: email.configured
        ? `Sending as ${email.from}`
        : "Transactional email (owner + admin: installs, support).",
    },
    {
      id: "sms",
      label: "Texting (SMS)",
      provider: "Twilio",
      configured: sms.configured,
      missing: sms.missing,
      note: sms.configured
        ? `From ${sms.from}`
        : "SMS alerts for install windows and service updates.",
    },
    {
      id: "payments",
      label: "Payments",
      provider: "Stripe",
      configured: payments.configured,
      missing: payments.missing,
      note: payments.configured
        ? payments.pricesConfigured
          ? "Checkout ready with configured Price IDs (price_…). Product ids (prod_…) are resolved to their default price."
          : "API key set — add STRIPE_PRICE_FLAT_FEE and STRIPE_PRICE_SUBSCRIPTION (use price_… ids from Stripe)."
        : "Flat fee + subscription checkout for owners.",
    },
    {
      id: "database",
      label: "Database",
      provider: "Turso",
      configured: database.configured,
      missing: database.missing,
      note: database.configured
        ? "App data persists in Turso (users, locks, keys, orders)."
        : "Optional durable store. Without it, published data is ephemeral.",
    },
  ];
}
