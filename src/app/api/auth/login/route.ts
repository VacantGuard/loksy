import { NextResponse } from "next/server";
import { findUserByEmail, verifyPassword } from "@/lib/db";
import { setSession } from "@/lib/session";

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
  const form = await request.formData();
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");

  try {
    const user = await findUserByEmail(email);
    if (!user || !(await verifyPassword(user, password))) {
      return loginErrorRedirect(request, "invalid", email);
    }

    await setSession({ userId: user.id });
    const dest = user.role === "admin" ? "/admin" : "/terminal";
    return NextResponse.redirect(new URL(dest, request.url), 303);
  } catch (err) {
    console.error("[loksy:auth:login]", err);
    return loginErrorRedirect(request, "server", email);
  }
}
