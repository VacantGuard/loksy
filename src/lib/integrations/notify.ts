import "server-only";

import { listAdminEmails } from "@/lib/db";
import { sendEmail } from "./email";
import { sendSms } from "./sms";

async function opsEmails(): Promise<string[]> {
  const fromEnv = (process.env.LOKSY_OPS_EMAIL || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  const admins = await listAdminEmails();
  return [...new Set([...fromEnv, ...admins])];
}

async function notifyOps(input: {
  subject: string;
  text: string;
}) {
  const recipients = await opsEmails();
  if (recipients.length === 0) {
    console.info("[loksy:ops:no-recipients]", input.subject);
    return [];
  }
  return Promise.all(
    recipients.map((to) =>
      sendEmail({
        to,
        subject: input.subject,
        text: input.text,
      }),
    ),
  );
}

export async function notifyInstallScheduled(input: {
  ownerEmail: string;
  ownerName: string;
  ownerPhone?: string;
  address: string;
  preferredDate: string;
  preferredWindow: string;
}) {
  const subject = "Loksy install scheduled";
  const windowNote =
    input.preferredWindow && input.preferredWindow !== "flexible"
      ? `Preferred window (legacy): ${input.preferredWindow}`
      : "Exact install time will be confirmed by Loksy.";
  const text = [
    `Hi ${input.ownerName},`,
    "",
    "Your Loksy lockbox install is on the calendar.",
    `Address: ${input.address}`,
    `Preferred date: ${input.preferredDate}`,
    windowNote,
    "",
    "Loksy ops has your request in the admin terminal.",
    "Track it anytime in your owner terminal.",
    "— Loksy",
  ].join("\n");

  const email = await sendEmail({
    to: input.ownerEmail,
    subject,
    text,
  });

  const ops = await notifyOps({
    subject: `New install request · ${input.address}`,
    text: [
      "New owner install request in the admin terminal.",
      "",
      `Owner: ${input.ownerName} <${input.ownerEmail}>`,
      `Address: ${input.address}`,
      `Preferred date: ${input.preferredDate}`,
      windowNote,
      "",
      "Open /admin/installs to manage the queue.",
    ].join("\n"),
  });

  let sms = null;
  if (input.ownerPhone) {
    sms = await sendSms({
      to: input.ownerPhone,
      body: `Loksy: install preferred for ${input.preferredDate} at ${input.address}. We'll confirm timing.`,
    });
  }

  return { email, ops, sms };
}

export async function notifySupportReceived(input: {
  ownerEmail: string;
  ownerName: string;
  subject: string;
  message: string;
  lockboxLabel?: string;
}) {
  const ownerMail = await sendEmail({
    to: input.ownerEmail,
    subject: "We got your Loksy support request",
    text: [
      `Hi ${input.ownerName},`,
      "",
      `We received your support request: “${input.subject}”.`,
      "It is in the Loksy admin queue — a tech will follow up by email.",
      "",
      "— Loksy",
    ].join("\n"),
  });

  const ops = await notifyOps({
    subject: `Support request · ${input.subject}`,
    text: [
      "New owner support request in the admin terminal.",
      "",
      `Owner: ${input.ownerName} <${input.ownerEmail}>`,
      input.lockboxLabel ? `Lockbox: ${input.lockboxLabel}` : "Lockbox: (none)",
      `Subject: ${input.subject}`,
      "",
      input.message,
      "",
      "Open /admin/support to respond.",
    ].join("\n"),
  });

  return { ownerMail, ops };
}

export async function notifyOwnerInstallStatus(input: {
  ownerEmail: string;
  ownerName: string;
  address: string;
  status: "completed" | "canceled";
}) {
  const done = input.status === "completed";
  return sendEmail({
    to: input.ownerEmail,
    subject: done
      ? "Loksy install marked completed"
      : "Loksy install canceled",
    text: [
      `Hi ${input.ownerName},`,
      "",
      done
        ? `Your install at ${input.address} was marked completed by Loksy ops.`
        : `Your install request at ${input.address} was canceled by Loksy ops.`,
      "Details are in your owner terminal.",
      "",
      "— Loksy",
    ].join("\n"),
  });
}

export async function notifyOwnerSupportStatus(input: {
  ownerEmail: string;
  ownerName: string;
  subject: string;
  status: "in_progress" | "resolved";
}) {
  const resolved = input.status === "resolved";
  return sendEmail({
    to: input.ownerEmail,
    subject: resolved
      ? `Support resolved · ${input.subject}`
      : `Support update · ${input.subject}`,
    text: [
      `Hi ${input.ownerName},`,
      "",
      resolved
        ? `Your support request “${input.subject}” was marked resolved.`
        : `Loksy ops is working on “${input.subject}” (in progress).`,
      "You can track status in your owner terminal.",
      "",
      "— Loksy",
    ].join("\n"),
  });
}

export async function notifyVirtualKeyIssued(input: {
  recipientEmail: string;
  recipientName: string;
  lockLabel: string;
  address: string;
  code: string;
  ownerName: string;
  notes?: string;
}) {
  return sendEmail({
    to: input.recipientEmail,
    subject: `Loksy access code · ${input.lockLabel}`,
    text: [
      `Hi ${input.recipientName},`,
      "",
      `${input.ownerName} issued you a Loksy virtual key.`,
      `Lock: ${input.lockLabel}`,
      `Address: ${input.address}`,
      `Access code: ${input.code}`,
      input.notes ? `Notes: ${input.notes}` : null,
      "",
      "This code is for entry only — you do not get a Loksy login.",
      "— Loksy",
    ]
      .filter(Boolean)
      .join("\n"),
  });
}
