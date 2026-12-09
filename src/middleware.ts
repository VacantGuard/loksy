import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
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
 * Slide the encrypted session cookie forward on navigations so owners stay
 * signed in until they explicitly sign out (including home ↔ terminal).
 */
export async function middleware(request: NextRequest) {
  const password = passwordFromEnv();
  const raw = request.cookies.get(COOKIE_NAME)?.value;
  if (!password || !raw) {
    return NextResponse.next();
  }

  try {
    const data = await unsealData<SessionData>(raw, { password });
    if (!data.userId) {
      return NextResponse.next();
    }

    const sealed = await sealData(
      { userId: data.userId },
      { password, ttl: SESSION_TTL_SECONDS },
    );
    const response = NextResponse.next();
    response.cookies.set(COOKIE_NAME, sealed, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return response;
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/signup",
    "/terminal/:path*",
    "/admin/:path*",
  ],
};
