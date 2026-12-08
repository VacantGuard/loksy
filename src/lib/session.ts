import "server-only";

import { randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { cookies } from "next/headers";
import { sealData, unsealData } from "iron-session";

export type SessionData = {
  userId?: string;
};

const COOKIE_NAME = "loksy_session";
const LOCAL_SECRET_PATH = path.join(process.cwd(), ".data", "session-secret");

let cachedPassword: string | null = null;

/**
 * Prefer SESSION_PASSWORD (min 32 chars). Production requires it.
 * Locally, fall back to a random secret under .data/ (gitignored).
 */
async function sessionPassword(): Promise<string> {
  if (cachedPassword) return cachedPassword;

  const fromEnv = process.env.SESSION_PASSWORD?.trim() || "";
  if (fromEnv.length >= 32) {
    cachedPassword = fromEnv;
    return cachedPassword;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_PASSWORD must be set to at least 32 characters in production",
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

export async function setSession(data: SessionData): Promise<void> {
  const sealed = await sealData(data, {
    password: await sessionPassword(),
    ttl: 60 * 60 * 24 * 14,
  });
  const jar = await cookies();
  jar.set(COOKIE_NAME, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSession(): Promise<void> {
  try {
    const jar = await cookies();
    jar.set(COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  } catch {
    // Ignore cookie clear failures on restricted hosts.
  }
}
