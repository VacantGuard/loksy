import "server-only";

import { cookies } from "next/headers";
import { sealData, unsealData } from "iron-session";

export type SessionData = {
  userId?: string;
};

const COOKIE_NAME = "loksy_session";

function sessionPassword(): string {
  const password = process.env.SESSION_PASSWORD;
  if (password && password.length >= 32) {
    return password;
  }
  // Dev fallback so local `npm run dev` works without .env
  return "loksy-dev-session-password-min-32-chars!!";
}

export async function getSession(): Promise<SessionData> {
  const cookie = (await cookies()).get(COOKIE_NAME)?.value;
  if (!cookie) {
    return {};
  }
  try {
    return await unsealData<SessionData>(cookie, {
      password: sessionPassword(),
    });
  } catch {
    return {};
  }
}

export async function setSession(data: SessionData): Promise<void> {
  const sealed = await sealData(data, {
    password: sessionPassword(),
    ttl: 60 * 60 * 24 * 14,
  });
  (await cookies()).set(COOKIE_NAME, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
