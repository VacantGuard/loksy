import { NextResponse } from "next/server";
import { resetPasswordWithToken } from "@/lib/db";

function redirectWith(
  request: Request,
  params: Record<string, string>,
) {
  const url = new URL("/reset-password", request.url);
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
  }
  return NextResponse.redirect(url, 303);
}

export async function POST(request: Request) {
  let token = "";
  try {
    const form = await request.formData();
    token = String(form.get("token") || "").trim();
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirm") || "");

    if (!token) {
      return redirectWith(request, { error: "invalid" });
    }
    if (password.length < 8) {
      return redirectWith(request, { error: "weak", token });
    }
    if (password !== confirm) {
      return redirectWith(request, { error: "mismatch", token });
    }

    const result = await resetPasswordWithToken(token, password);
    if (!result.ok) {
      return redirectWith(request, {
        error: result.reason,
        ...(result.reason === "weak" ? { token } : {}),
      });
    }
    return redirectWith(request, { done: "1" });
  } catch (err) {
    console.error("[loksy:auth:reset-password]", err);
    return redirectWith(request, { error: "server", token });
  }
}
