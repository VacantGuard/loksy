import "server-only";

import { getEmailConfig } from "./config";

export type EmailResult =
  | { ok: true; mode: "live"; id: string }
  | { ok: true; mode: "sample"; id: string }
  | { ok: false; error: string };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function textToSafeHtml(text: string): string {
  return `<p>${escapeHtml(text).replace(/\n/g, "<br/>")}</p>`;
}

export async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<EmailResult> {
  const config = getEmailConfig();
  if (!config.configured) {
    // Local/preview can soft-sample. Production must not pretend a reset/install
    // email was delivered.
    if (process.env.VERCEL_ENV === "production") {
      console.error("[loksy:email] RESEND_API_KEY missing in production", {
        to: input.to,
        subject: input.subject,
      });
      return {
        ok: false,
        error: "Email is not configured (RESEND_API_KEY).",
      };
    }
    const id = `sample-email-${Date.now()}`;
    // Do not log body — may include access codes.
    console.info("[loksy:email:sample]", {
      id,
      to: input.to,
      subject: input.subject,
      bytes: input.text.length,
    });
    return { ok: true, mode: "sample", id };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: config.from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
        html: input.html || textToSafeHtml(input.text),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
    };

    if (!res.ok) {
      const message = data.message || `Resend error (${res.status})`;
      console.error("[loksy:email:resend]", {
        status: res.status,
        message,
        to: input.to,
      });
      return {
        ok: false,
        error: message,
      };
    }

    return { ok: true, mode: "live", id: data.id || `resend-${Date.now()}` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Email send failed",
    };
  }
}
