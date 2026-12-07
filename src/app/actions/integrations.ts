"use server";

import { redirect } from "next/navigation";
import { requireAdminForAction } from "@/lib/auth";
import { sendEmail } from "@/lib/integrations/email";
import { sendSms } from "@/lib/integrations/sms";

export async function sendTestEmail(formData: FormData): Promise<void> {
  await requireAdminForAction();
  const to = String(formData.get("to") || "").trim();
  if (!to) redirect("/admin/integrations?email=missing");

  const result = await sendEmail({
    to,
    subject: "Loksy test email",
    text: "This is a Loksy integrations test email. If you received it, Resend is connected.",
  });

  if (!result.ok) {
    redirect(`/admin/integrations?email=error`);
  }
  redirect(
    `/admin/integrations?email=${result.mode === "live" ? "sent" : "sample"}`,
  );
}

export async function sendTestSms(formData: FormData): Promise<void> {
  await requireAdminForAction();
  const to = String(formData.get("to") || "").trim();
  if (!to) redirect("/admin/integrations?sms=missing");

  const result = await sendSms({
    to,
    body: "Loksy test SMS — Twilio is connected.",
  });

  if (!result.ok) {
    redirect(`/admin/integrations?sms=error`);
  }
  redirect(`/admin/integrations?sms=${result.mode === "live" ? "sent" : "sample"}`);
}
