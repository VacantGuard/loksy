import "server-only";

import { createClient, type Client } from "@libsql/client";
import type { StoreData } from "./types";

const STORE_ROW_ID = "main";

declare global {
  // eslint-disable-next-line no-var
  var __loksyTurso: Client | undefined;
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

function client(): Client | null {
  const env = getTursoEnv();
  if (!env.configured) return null;
  if (!globalThis.__loksyTurso) {
    globalThis.__loksyTurso = createClient({
      url: env.url,
      authToken: env.authToken,
    });
  }
  return globalThis.__loksyTurso;
}

async function ensureSchema(db: Client): Promise<void> {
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
  const db = client();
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
  const db = client();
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
