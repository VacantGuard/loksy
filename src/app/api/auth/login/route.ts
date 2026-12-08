import { NextResponse } from "next/server";
import { findUserByEmail, verifyPassword } from "@/lib/db";
import { setSession } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    const user = await findUserByEmail(email);
    if (!user || !(await verifyPassword(user, password))) {
      const url = new URL("/login", request.url);
      url.searchParams.set("error", "invalid");
      return NextResponse.redirect(url, 303);
    }

    await setSession({ userId: user.id });
    const dest = user.role === "admin" ? "/admin" : "/terminal";
    return NextResponse.redirect(new URL(dest, request.url), 303);
  } catch (err) {
    console.error("[loksy:auth:login]", err);
    const url = new URL("/login", request.url);
    url.searchParams.set("error", "server");
    return NextResponse.redirect(url, 303);
  }
}
