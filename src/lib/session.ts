import "server-only";

import { createHash, randomBytes } from "crypto";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { cookies } from "next/headers";
import { sealData, unsealData } from "iron-session";
import type { NextResponse } from "next/server";

export type SessionData = {
  userId?: string;
};

const COOKIE_NAME = "loksy_session";
const LOCAL_SECRET_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), "loksy-session-secret")
  : path.join(process.cwd(), ".data", "session-secret");
/** Keep owners signed in until they explicitly sign out (rolling expiry). */
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 180;

let cachedPassword: string | null = null;

/**
 * Prefer SESSION_PASSWORD (min 32 chars). Production requires it.
 * Locally, fall back to a random secret under .data/ (gitignored).
 */
async function sessionPassword(): Promise<string> {
  if (cachedPassword) return cachedPassword;

  const fromEnv = process.env.SESSION_PASSWORD?.trim() || "";
  if (fromEnv) {
    // iron-session requires >= 32 chars. If the env value is shorter,
    // derive a stable 64-char key so production signup/login still work.
    cachedPassword =
      fromEnv.length >= 32
        ? fromEnv
        : createHash("sha256").update(`loksy:${fromEnv}`).digest("hex");
    return cachedPassword;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_PASSWORD must be set in production (32+ characters recommended)",
    );
  }

  try {
    const existing = (await fs.readFile(LOCAL_SECRET_PATH, "utf8")).trim();
    if (existing.length >= 32) {
      cachedPassword = existing;
      return cachedPassword;
    }
  } catch {
    // generate below
  }

  const generated = randomBytes(48).toString("base64url");
  try {
    await fs.mkdir(path.dirname(LOCAL_SECRET_PATH), { recursive: true });
    await fs.writeFile(LOCAL_SECRET_PATH, generated, { mode: 0o600 });
  } catch {
    // Read-only FS: keep in-memory only for this process.
  }
  cachedPassword = generated;
  return cachedPassword;
}

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

async function sealSession(data: SessionData): Promise<string> {
  return sealData(data, {
    password: await sessionPassword(),
    ttl: SESSION_TTL_SECONDS,
  });
}

export async function getSession(): Promise<SessionData> {
  try {
    const cookie = (await cookies()).get(COOKIE_NAME)?.value;
    if (!cookie) {
      return {};
    }
    return await unsealData<SessionData>(cookie, {
      password: await sessionPassword(),
    });
  } catch {
    return {};
  }
}

/** Server Actions / RSC: set via the Next cookie store. */
export async function setSession(data: SessionData): Promise<void> {
  const sealed = await sealSession(data);
  const jar = await cookies();
  jar.set(COOKIE_NAME, sealed, sessionCookieOptions());
}

/**
 * Route Handlers that return NextResponse.redirect must put the session
 * cookie on that response — cookies().set() alone often does not stick.
 */
export async function applySessionCookie(
  response: NextResponse,
  data: SessionData,
): Promise<NextResponse> {
  const sealed = await sealSession(data);
  response.cookies.set(COOKIE_NAME, sealed, sessionCookieOptions());
  return response;
}

export async function clearSession(): Promise<void> {
  try {
    const jar = await cookies();
    jar.set(COOKIE_NAME, "", {
      ...sessionCookieOptions(),
      maxAge: 0,
    });
  } catch {
    // Ignore cookie clear failures on restricted hosts.
  }
}
