import "server-only";

import { timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { unstable_rethrow } from "next/navigation";
import { parseCid } from "./email-link";
import { getTursoEnv, tursoExecute } from "./turso";

export type EmailEventType = "open" | "click" | "unsubscribe";

export type StoredEvent = {
  cid: string;
  type: EmailEventType;
  step: number | null;
  createdAt: string;
  userAgent: string | null;
};

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "loksy-data")
  : path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "email-events.json");

const EVENT_TYPES = new Set<EmailEventType>(["open", "click", "unsubscribe"]);

let fileChain: Promise<unknown> = Promise.resolve();
let schemaReady: Promise<void> | undefined;

function withFileLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = fileChain.then(fn, fn);
  fileChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function secretsMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length === 0 || b.length === 0) return false;
  if (a.length === b.length) return timingSafeEqual(a, b);
  timingSafeEqual(a, Buffer.alloc(a.length));
  return false;
}

/** Header, bearer token, then ?key=. Empty EMAIL_STATS_KEY refuses every request. */
export function authorizeStats(
  request: Request,
): "ok" | "unconfigured" | "unauthorized" {
  const expected = process.env.EMAIL_STATS_KEY?.trim() ?? "";
  if (!expected) return "unconfigured";

  const url = new URL(request.url);
  const header = request.headers.get("x-email-stats-key")?.trim() ?? "";
  const auth = request.headers.get("authorization")?.trim() ?? "";
  const bearer = /^bearer\s+/i.test(auth)
    ? auth.replace(/^bearer\s+/i, "").trim()
    : "";
  const query = url.searchParams.get("key")?.trim() ?? "";
  const provided = header || bearer || query;
  if (!provided || !secretsMatch(provided, expected)) return "unauthorized";
  return "ok";
}

export async function ensureEmailSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const table = await tursoExecute(
        `CREATE TABLE IF NOT EXISTS email_events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          cid TEXT NOT NULL,
          type TEXT NOT NULL,
          step INTEGER,
          created_at TEXT NOT NULL,
          user_agent TEXT
        )`,
      );
      if (!table) throw new Error("Turso client unavailable");
      const index = await tursoExecute(
        `CREATE INDEX IF NOT EXISTS email_events_cid_type_step
         ON email_events (cid, type, step)`,
      );
      if (!index) throw new Error("Turso client unavailable");
    })().catch((err) => {
      schemaReady = undefined;
      throw err;
    });
  }
  await schemaReady;
}

export async function readFileEvents(): Promise<StoredEvent[] | null> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as { events?: StoredEvent[] };
    return Array.isArray(parsed.events) ? parsed.events : null;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    return null;
  }
}

async function appendFileEvent(event: StoredEvent): Promise<boolean> {
  return withFileLock(async () => {
    const events = await readFileEvents();
    if (!events) return false;
    events.push(event);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify({ events }), "utf8");
    await fs.rename(tmp, DATA_FILE);
    return true;
  });
}

/**
 * Persist one tracking event. Does not store IP addresses.
 * Uses Turso when configured; otherwise a local file under .data/ (dev only).
 */
export async function recordEmailEvent(input: {
  cid: string;
  type: EmailEventType;
  step: number | null;
  userAgent: string | null;
}): Promise<boolean> {
  const cid = parseCid(input.cid);
  if (!cid || !EVENT_TYPES.has(input.type)) return false;
  const step =
    input.step === 1 || input.step === 2 || input.step === 3 || input.step === 4
      ? input.step
      : null;
  if (input.type !== "unsubscribe" && step == null) return false;

  const event: StoredEvent = {
    cid,
    type: input.type,
    step,
    createdAt: new Date().toISOString(),
    userAgent: input.userAgent?.slice(0, 300) ?? null,
  };

  try {
    if (getTursoEnv().configured) {
      await ensureEmailSchema();
      const rows = await tursoExecute(
        `INSERT INTO email_events (cid, type, step, created_at, user_agent)
         VALUES (?, ?, ?, ?, ?)`,
        [event.cid, event.type, event.step, event.createdAt, event.userAgent],
      );
      return rows !== null;
    }
    return await appendFileEvent(event);
  } catch (err) {
    unstable_rethrow(err);
    console.error(
      "[loksy:email:record]",
      err instanceof Error ? err.message : "failed",
    );
    return false;
  }
}
