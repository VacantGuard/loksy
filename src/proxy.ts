import { createHash } from "crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { sealData, unsealData } from "iron-session";

const COOKIE_NAME = "loksy_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 180;

type SessionData = { userId?: string };

function passwordFromEnv(): string | null {
  const fromEnv = process.env.SESSION_PASSWORD?.trim() || "";
  if (!fromEnv) return null;
  return fromEnv.length >= 32
    ? fromEnv
    : createHash("sha256").update(`loksy:${fromEnv}`).digest("hex");
}

/**
 * Attach pathname for layouts, and slide the encrypted session cookie so
 * owners stay signed in until they explicitly sign out (home ↔ terminal).
 */
export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const password = passwordFromEnv();
  const raw = request.cookies.get(COOKIE_NAME)?.value;
  if (!password || !raw) {
    return response;
  }

  try {
    const data = await unsealData<SessionData>(raw, { password });
    if (!data.userId) {
      return response;
    }

    const sealed = await sealData(
      { userId: data.userId },
      { password, ttl: SESSION_TTL_SECONDS },
    );
    response.cookies.set(COOKIE_NAME, sealed, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
  } catch {
    // Leave the existing cookie alone if unseal fails.
  }

  return response;
}

export const config = {
  matcher: ["/", "/login", "/signup", "/terminal/:path*", "/admin/:path*"],
};
