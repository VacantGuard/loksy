import { NextResponse } from "next/server";
import { createPasswordResetToken } from "@/lib/db";
import { sendEmail } from "@/lib/integrations/email";
import { getTursoEnv } from "@/lib/turso";

function redirectWith(
  request: Request,
  params: Record<string, string>,
) {
  const url = new URL("/forgot-password", request.url);
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
  }
  return NextResponse.redirect(url, 303);
}

export async function POST(request: Request) {
  let email = "";
  try {
    const form = await request.formData();
    email = String(form.get("email") || "").trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return redirectWith(request, { error: "invalid", email });
    }

    // Without Turso, owner accounts (and reset tokens) do not persist — the
    // lookup quietly misses and we would claim "sent" without delivering mail.
    if (
      process.env.VERCEL_ENV === "production" &&
      !getTursoEnv().configured
    ) {
      console.error(
        "[loksy:auth:forgot-password] missing Turso env",
        getTursoEnv().missing,
      );
      return redirectWith(request, { error: "server", email });
    }

    const created = await createPasswordResetToken(email);
    if (created) {
      const resetUrl = new URL("/reset-password", request.url);
      resetUrl.searchParams.set("token", created.token);

      const text = [
        `Hi ${created.user.name},`,
        "",
        "We received a request to reset your Loksy password.",
        "Open this link within the next hour to choose a new one:",
        resetUrl.toString(),
        "",
        "If you did not ask for this, you can ignore this email.",
        "— Loksy",
      ].join("\n");

      const result = await sendEmail({
        to: created.user.email,
        subject: "Reset your Loksy password",
        text,
      });

      if (!result.ok || result.mode !== "live") {
        console.error("[loksy:auth:forgot-password:email]", result);
        return redirectWith(request, { error: "server", email });
      }
    } else {
      console.info("[loksy:auth:forgot-password] no account for email");
    }

    // Always show the same success page (do not leak whether the email exists).
    return redirectWith(request, { sent: "1" });
  } catch (err) {
    console.error("[loksy:auth:forgot-password]", err);
    return redirectWith(request, { error: "server", email });
  }
}
