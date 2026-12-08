import { NextResponse } from "next/server";
import {
  createInstallRequest,
  createUser,
} from "@/lib/db";
import { notifyInstallScheduled } from "@/lib/integrations/notify";
import { applySessionCookie } from "@/lib/session";
import { getTursoEnv } from "@/lib/turso";

function signupErrorRedirect(
  request: Request,
  code: "invalid" | "exists" | "server",
  intent: URLSearchParams,
) {
  const url = new URL("/signup", request.url);
  url.searchParams.set("error", code);
  for (const [key, value] of intent.entries()) {
    if (value) url.searchParams.set(key, value);
  }
  return NextResponse.redirect(url, 303);
}

export async function POST(request: Request) {
  const intentParams = new URLSearchParams();
  try {
    const form = await request.formData();
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const acceptTerms = String(form.get("acceptTerms") || "") === "1";

    const intentDate = String(form.get("intentDate") || "").trim();
    const intentWindow = String(form.get("intentWindow") || "").trim();
    const intentAddress = String(form.get("intentAddress") || "").trim();
    const intentCity = String(form.get("intentCity") || "").trim();
    const intentZip = String(form.get("intentZip") || "").trim();
    const intentState = String(form.get("intentState") || "IL").trim();

    if (intentDate) intentParams.set("preferredDate", intentDate);
    if (intentWindow) intentParams.set("preferredWindow", intentWindow);
    if (intentAddress) intentParams.set("addressLine1", intentAddress);
    if (intentCity) intentParams.set("city", intentCity);
    if (intentZip) intentParams.set("zip", intentZip);
    if (intentState) intentParams.set("state", intentState);

    if (!name || !email || password.length < 8 || !acceptTerms) {
      return signupErrorRedirect(request, "invalid", intentParams);
    }

    // Without Turso on Vercel, createUser only lives in one serverless instance —
    // the next request can't find the owner and bounces to /login.
    if (
      process.env.VERCEL_ENV === "production" &&
      !getTursoEnv().configured
    ) {
      console.error(
        "[loksy:auth:signup] missing Turso env",
        getTursoEnv().missing,
      );
      return signupErrorRedirect(request, "server", intentParams);
    }

    const user = await createUser({ name, email, password });

    let dest = "/terminal";
    if (intentDate && intentWindow && intentAddress && intentCity && intentZip) {
      try {
        const { lockbox } = await createInstallRequest({
          ownerId: user.id,
          addressLine1: intentAddress,
          city: intentCity,
          state: intentState || "IL",
          zip: intentZip,
          preferredDate: intentDate,
          preferredWindow: intentWindow,
        });
        await notifyInstallScheduled({
          ownerEmail: user.email,
          ownerName: user.name,
          address: `${intentAddress}, ${intentCity}, ${intentState || "IL"} ${intentZip}`,
          preferredDate: intentDate,
          preferredWindow: intentWindow,
        });
        dest = `/terminal/billing?purchase=1&box=${encodeURIComponent(lockbox.id)}`;
      } catch (scheduleErr) {
        // Account exists — don't fail signup if install scheduling/email fails.
        console.error("[loksy:auth:signup:schedule]", scheduleErr);
        dest = "/terminal";
      }
    }

    const response = NextResponse.redirect(new URL(dest, request.url), 303);
    try {
      return await applySessionCookie(response, { userId: user.id });
    } catch (sessionErr) {
      console.error("[loksy:auth:signup:session]", sessionErr);
      // Account was created; send them to login rather than a raw 500.
      return NextResponse.redirect(
        new URL("/login?email=" + encodeURIComponent(email), request.url),
        303,
      );
    }
  } catch (err) {
    console.error("[loksy:auth:signup]", err);
    const message = err instanceof Error ? err.message : "";
    if (message.toLowerCase().includes("already exists")) {
      return signupErrorRedirect(request, "exists", intentParams);
    }
    return signupErrorRedirect(request, "server", intentParams);
  }
}
