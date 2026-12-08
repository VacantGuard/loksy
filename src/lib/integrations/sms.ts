import "server-only";

import { getSmsConfig } from "./config";

export type SmsResult =
  | { ok: true; mode: "live"; id: string }
  | { ok: true; mode: "sample"; id: string }
  | { ok: false; error: string };

export async function sendSms(input: {
  to: string;
  body: string;
}): Promise<SmsResult> {
  const config = getSmsConfig();
  if (!config.configured) {
    const id = `sample-sms-${Date.now()}`;
    // Do not log body — may include access codes or PII.
    console.info("[loksy:sms:sample]", {
      id,
      to: input.to,
      bytes: input.body.length,
    });
    return { ok: true, mode: "sample", id };
  }

  const to = input.to.trim();
  if (!to) {
    return { ok: false, error: "Missing SMS recipient." };
  }

  try {
    const auth = Buffer.from(
      `${config.accountSid}:${config.authToken}`,
    ).toString("base64");
    const params = new URLSearchParams({
      To: to,
      From: config.from,
      Body: input.body,
    });

    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${config.accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      },
    );

    const data = (await res.json().catch(() => ({}))) as {
      sid?: string;
      message?: string;
      error_message?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        error: data.error_message || data.message || `Twilio error (${res.status})`,
      };
    }

    return { ok: true, mode: "live", id: data.sid || `twilio-${Date.now()}` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "SMS send failed",
    };
  }
}
