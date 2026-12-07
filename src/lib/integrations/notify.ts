import "server-only";

import { sendEmail } from "./email";
import { sendSms } from "./sms";

export async function notifyInstallScheduled(input: {
  ownerEmail: string;
  ownerName: string;
  ownerPhone?: string;
  address: string;
  preferredDate: string;
  preferredWindow: string;
}) {
  const subject = "Loksy install scheduled";
  const text = [
    `Hi ${input.ownerName},`,
    "",
    "Your Loksy lockbox install is on the calendar.",
    `Address: ${input.address}`,
    `Date: ${input.preferredDate}`,
    `Window: ${input.preferredWindow}`,
    "",
    "Track it anytime in your owner terminal.",
    "— Loksy",
  ].join("\n");

  const email = await sendEmail({
    to: input.ownerEmail,
    subject,
    text,
  });

  let sms = null;
  if (input.ownerPhone) {
    sms = await sendSms({
      to: input.ownerPhone,
      body: `Loksy: install scheduled for ${input.preferredDate} (${input.preferredWindow}) at ${input.address}.`,
    });
  }

  return { email, sms };
}

export async function notifySupportReceived(input: {
  ownerEmail: string;
  ownerName: string;
  subject: string;
}) {
  return sendEmail({
    to: input.ownerEmail,
    subject: "We got your Loksy support request",
    text: [
      `Hi ${input.ownerName},`,
      "",
      `We received your support request: “${input.subject}”.`,
      "A Loksy tech will follow up by email.",
      "",
      "— Loksy",
    ].join("\n"),
  });
}
