import "server-only";

import type { StoreData } from "./types";

const STORE_ROW_ID = "main";

type TursoClient = {
  execute: (
    stmt:
      | string
      | {
          sql: string;
          args?: Array<string | number | null>;
        },
  ) => Promise<{ rows: Array<Record<string, unknown>> }>;
};

declare global {
  // eslint-disable-next-line no-var
  var __loksyTurso: TursoClient | undefined;
  // eslint-disable-next-line no-var
  var __loksyTursoReady: Promise<void> | undefined;
}

export function getTursoEnv() {
  const url = process.env.TURSO_DATABASE_URL?.trim() || "";
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || "";
  const missing: string[] = [];
  if (!url) missing.push("TURSO_DATABASE_URL");
  if (!authToken) missing.push("TURSO_AUTH_TOKEN");
  return {
    url,
    authToken,
    configured: missing.length === 0,
    missing,
  };
}

/** Run one statement. Returns null when Turso is not configured or the client failed to load. */
export async function tursoExecute(
  sql: string,
  args: Array<string | number | null> = [],
): Promise<Array<Record<string, unknown>> | null> {
  const db = await client();
  if (!db) return null;
  const result = await db.execute({ sql, args });
  return result.rows;
}

async function client(): Promise<TursoClient | null> {
  const env = getTursoEnv();
  if (!env.configured) return null;
  if (globalThis.__loksyTurso) return globalThis.__loksyTurso;

  try {
    // Lazy load so pages that only import getTursoEnv / db types don't pull
    // @libsql/client into the module graph at evaluate time.
    const { createClient } = await import("@libsql/client");
    globalThis.__loksyTurso = createClient({
      url: env.url,
      authToken: env.authToken,
    }) as unknown as TursoClient;
    return globalThis.__loksyTurso;
  } catch (err) {
    console.error("[loksy:turso:client]", err);
    return null;
  }
}

async function ensureSchema(db: TursoClient): Promise<void> {
  if (!globalThis.__loksyTursoReady) {
    globalThis.__loksyTursoReady = db
      .execute(
        `CREATE TABLE IF NOT EXISTS loksy_store (
          id TEXT PRIMARY KEY,
          data TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )`,
      )
      .then(() => undefined)
      .catch((err) => {
        globalThis.__loksyTursoReady = undefined;
        throw err;
      });
  }
  await globalThis.__loksyTursoReady;
}

export async function readStoreFromTurso(): Promise<StoreData | null> {
  const db = await client();
  if (!db) return null;
  try {
    await ensureSchema(db);
    const result = await db.execute({
      sql: "SELECT data FROM loksy_store WHERE id = ?",
      args: [STORE_ROW_ID],
    });
    const raw = result.rows[0]?.data;
    if (typeof raw !== "string" || !raw) return null;
    return JSON.parse(raw) as StoreData;
  } catch (err) {
    console.error("[loksy:turso:read]", err);
    return null;
  }
}

export async function writeStoreToTurso(store: StoreData): Promise<boolean> {
  const db = await client();
  if (!db) return false;
  try {
    await ensureSchema(db);
    const now = new Date().toISOString();
    await db.execute({
      sql: `INSERT INTO loksy_store (id, data, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              data = excluded.data,
              updated_at = excluded.updated_at`,
      args: [STORE_ROW_ID, JSON.stringify(store), now],
    });
    return true;
  } catch (err) {
    console.error("[loksy:turso:write]", err);
    return false;
  }
}
