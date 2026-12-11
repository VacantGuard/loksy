import "server-only";

import { unstable_rethrow } from "next/navigation";
import { parseCid } from "./email-link";
import {
  ensureEmailSchema,
  readFileEvents,
  type EmailEventType,
  type StoredEvent,
} from "./email-events";
import { getTursoEnv, tursoExecute } from "./turso";

export type ContactEvent = {
  cid: string;
  type: EmailEventType;
  step: number | null;
  first: string;
  last: string;
  count: number;
};

export type StepTotals = {
  step: number;
  uniqueOpens: number;
  uniqueClicks: number;
  unsubscribes: number;
};

export type EmailStats = {
  generatedAt: string;
  steps: StepTotals[];
  unsubscribes: number;
  unsubscribedCids: string[];
  contacts: ContactEvent[];
};

function compareContacts(a: ContactEvent, b: ContactEvent): number {
  return (
    a.cid.localeCompare(b.cid) ||
    a.type.localeCompare(b.type) ||
    (a.step ?? 0) - (b.step ?? 0)
  );
}

function validStep(step: number | null): number | null {
  return step === 1 || step === 2 || step === 3 || step === 4 ? step : null;
}

function groupEvents(events: StoredEvent[]): ContactEvent[] {
  const map = new Map<string, ContactEvent>();
  for (const event of events) {
    if (!parseCid(event.cid)) continue;
    if (event.type !== "open" && event.type !== "click" && event.type !== "unsubscribe") {
      continue;
    }
    const step = validStep(event.step);
    const key = `${event.cid}\0${event.type}\0${step ?? ""}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        cid: event.cid,
        type: event.type,
        step,
        first: event.createdAt,
        last: event.createdAt,
        count: 1,
      });
      continue;
    }
    existing.count += 1;
    if (event.createdAt < existing.first) existing.first = event.createdAt;
    if (event.createdAt > existing.last) existing.last = event.createdAt;
  }
  return [...map.values()].sort(compareContacts);
}

function cell(row: Record<string, unknown>, name: string): unknown {
  if (name in row) return row[name];
  const lower = name.toLowerCase();
  for (const key of Object.keys(row)) {
    if (key.toLowerCase() === lower) return row[key];
  }
  return undefined;
}

function asCount(value: unknown): number {
  const n = typeof value === "bigint" ? Number(value) : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function rowsToContacts(rows: Array<Record<string, unknown>>): ContactEvent[] {
  const contacts: ContactEvent[] = [];
  for (const row of rows) {
    const cid = cell(row, "cid");
    const type = cell(row, "type");
    if (typeof cid !== "string" || !parseCid(cid)) continue;
    if (type !== "open" && type !== "click" && type !== "unsubscribe") continue;
    const stepRaw = cell(row, "step");
    const stepNum = typeof stepRaw === "bigint" ? Number(stepRaw) : Number(stepRaw);
    const first = cell(row, "first_at");
    const last = cell(row, "last_at");
    contacts.push({
      cid,
      type,
      step: validStep(Number.isFinite(stepNum) ? stepNum : null),
      first: typeof first === "string" ? first : "",
      last: typeof last === "string" ? last : "",
      count: asCount(cell(row, "event_count")),
    });
  }
  contacts.sort(compareContacts);
  return contacts;
}

function statsFromContacts(contacts: ContactEvent[]): EmailStats {
  const steps = [1, 2, 3, 4].map((step) => ({
    step,
    uniqueOpens: contacts.filter((c) => c.type === "open" && c.step === step).length,
    uniqueClicks: contacts.filter((c) => c.type === "click" && c.step === step).length,
    unsubscribes: contacts.filter((c) => c.type === "unsubscribe" && c.step === step)
      .length,
  }));
  const unsubscribedCids = [
    ...new Set(contacts.filter((c) => c.type === "unsubscribe").map((c) => c.cid)),
  ].sort();

  return {
    generatedAt: new Date().toISOString(),
    steps,
    unsubscribes: unsubscribedCids.length,
    unsubscribedCids,
    contacts,
  };
}

export async function getEmailStats(): Promise<EmailStats | null> {
  try {
    if (getTursoEnv().configured) {
      await ensureEmailSchema();
      const rows = await tursoExecute(
        `SELECT cid, type, step,
                MIN(created_at) AS first_at,
                MAX(created_at) AS last_at,
                COUNT(*) AS event_count
         FROM email_events
         GROUP BY cid, type, step`,
      );
      if (!rows) return null;
      return statsFromContacts(rowsToContacts(rows));
    }
    const events = await readFileEvents();
    if (!events) return null;
    return statsFromContacts(groupEvents(events));
  } catch (err) {
    unstable_rethrow(err);
    console.error(
      "[loksy:email:stats]",
      err instanceof Error ? err.message : "failed",
    );
    return null;
  }
}
