"use client";

import { useMemo, useState, useActionState, useEffect } from "react";
import { schedulePublicInstall, type ActionState } from "@/app/actions/terminal";

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, n: number) {
  const next = new Date(d);
  next.setDate(next.getDate() + n);
  return next;
}

function formatISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const WINDOWS = [
  { value: "morning", label: "Morning · 8–12" },
  { value: "afternoon", label: "Afternoon · 12–4" },
  { value: "evening", label: "Evening · 4–7" },
] as const;

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function ScheduleCalendar({
  embedded = false,
  defaultDate,
}: {
  embedded?: boolean;
  defaultDate?: string;
}) {
  const [today, setToday] = useState<Date | null>(null);
  const [cursor, setCursor] = useState<Date | null>(null);
  const [selected, setSelected] = useState<string>(defaultDate || "");
  const [windowValue, setWindowValue] = useState("morning");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    schedulePublicInstall,
    {},
  );

  useEffect(() => {
    const t = startOfDay(new Date());
    setToday(t);
    setCursor(new Date(t.getFullYear(), t.getMonth(), 1));
    setSelected((prev) => prev || defaultDate || formatISODate(addDays(t, 2)));
  }, [defaultDate]);

  const days = useMemo(() => {
    if (!cursor) return [];
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(
      cursor.getFullYear(),
      cursor.getMonth() + 1,
      0,
    ).getDate();
    const cells: Array<{ date: Date | null; iso: string | null }> = [];
    for (let i = 0; i < startPad; i++) cells.push({ date: null, iso: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(cursor.getFullYear(), cursor.getMonth(), d);
      cells.push({ date, iso: formatISODate(date) });
    }
    return cells;
  }, [cursor]);

  const monthLabel = cursor
    ? cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Loading calendar…";

  return (
    <div
      className={
        embedded
          ? "w-full"
          : "w-full overflow-hidden rounded-xl border border-steel/10 bg-loksy-white shadow-[0_24px_60px_-30px_rgba(16,20,26,0.45)]"
      }
    >
      <div className={embedded ? "" : "grid gap-0 lg:grid-cols-[1.05fr_0.95fr]"}>
        <div
          className={
            embedded
              ? "mb-5"
              : "border-b border-steel/10 p-5 md:p-7 lg:border-b-0 lg:border-r"
          }
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold text-ink">
              {monthLabel}
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-md border border-steel/15 px-3 py-1.5 text-sm text-steel hover:bg-paper"
                disabled={!cursor}
                onClick={() =>
                  cursor &&
                  setCursor(
                    new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1),
                  )
                }
                aria-label="Previous month"
              >
                ←
              </button>
              <button
                type="button"
                className="rounded-md border border-steel/15 px-3 py-1.5 text-sm text-steel hover:bg-paper"
                disabled={!cursor}
                onClick={() =>
                  cursor &&
                  setCursor(
                    new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1),
                  )
                }
                aria-label="Next month"
              >
                →
              </button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-fog">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {!today || !cursor
              ? Array.from({ length: 35 }).map((_, idx) => (
                  <div
                    key={`skeleton-${idx}`}
                    className="aspect-square rounded-md bg-mist/40"
                  />
                ))
              : days.map((cell, idx) => {
                  if (!cell.date || !cell.iso) {
                    return <div key={`empty-${idx}`} className="aspect-square" />;
                  }
                  const disabled = cell.date < today;
                  const isSelected = selected === cell.iso;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelected(cell.iso!)}
                      className={`aspect-square rounded-md text-sm font-medium transition ${
                        disabled
                          ? "cursor-not-allowed text-fog/50"
                          : isSelected
                            ? "bg-lake text-white"
                            : "text-ink hover:bg-mist/60"
                      }`}
                    >
                      {cell.date.getDate()}
                    </button>
                  );
                })}
          </div>
        </div>

        <form
          action={action}
          className={embedded ? "space-y-4" : "space-y-4 p-5 md:p-7"}
        >
          <input type="hidden" name="preferredDate" value={selected} />
          <input type="hidden" name="preferredWindow" value={windowValue} />

          <div>
            <p className="mb-2 text-sm font-semibold text-steel">Install window</p>
            <div className="flex flex-col gap-2">
              {WINDOWS.map((w) => (
                <button
                  key={w.value}
                  type="button"
                  onClick={() => setWindowValue(w.value)}
                  className={`rounded-md border px-3 py-2.5 text-left text-sm transition ${
                    windowValue === w.value
                      ? "border-lake bg-lake/10 text-lake-deep"
                      : "border-steel/15 text-steel hover:border-steel/30"
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-semibold text-steel">
                Install address
              </span>
              <input
                className="input-field"
                name="addressLine1"
                placeholder="Street address"
                required
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">
                City
              </span>
              <input
                className="input-field"
                name="city"
                defaultValue="Chicago"
                required
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">
                ZIP
              </span>
              <input
                className="input-field"
                name="zip"
                placeholder="60614"
                required
              />
            </label>
          </div>

          {state.error ? (
            <p className="text-sm text-danger" role="alert">
              {state.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending || !selected}
            className="btn-primary cta-pulse w-full disabled:opacity-60"
          >
            {pending ? "Continuing…" : "Schedule my first install"}
          </button>
          <p className="text-xs leading-relaxed text-fog">
            Next step: create your owner account. Same Loksy brand — no marketplace
            handoff.
          </p>
        </form>
      </div>
    </div>
  );
}
