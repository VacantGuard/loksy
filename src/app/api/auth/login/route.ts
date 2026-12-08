import { NextResponse } from "next/server";
import { findUserByEmail, verifyPassword } from "@/lib/db";
import { applySessionCookie } from "@/lib/session";

function loginErrorRedirect(
  request: Request,
  code: "invalid" | "server",
  email: string,
) {
  const url = new URL("/login", request.url);
  url.searchParams.set("error", code);
  if (email) url.searchParams.set("email", email);
  return NextResponse.redirect(url, 303);
}

export async function POST(request: Request) {
  let email = "";
  try {
    const form = await request.formData();
    email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    const user = await findUserByEmail(email);
    if (!user || !(await verifyPassword(user, password))) {
      return loginErrorRedirect(request, "invalid", email);
    }

    const dest = user.role === "admin" ? "/admin" : "/terminal";
    const response = NextResponse.redirect(new URL(dest, request.url), 303);
    return await applySessionCookie(response, { userId: user.id });
  } catch (err) {
    console.error("[loksy:auth:login]", err);
    return loginErrorRedirect(request, "server", email);
  }
}
