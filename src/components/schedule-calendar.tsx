"use client";

import { useMemo, useState, useActionState, useEffect } from "react";
import { schedulePublicInstall, type ActionState } from "@/app/actions/terminal";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import { FLEXIBLE_INSTALL_WINDOW } from "@/lib/admin-format";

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
                className="min-h-10 min-w-10 rounded-md border border-steel/15 px-3 py-1.5 text-sm text-steel hover:bg-paper"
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
                className="min-h-10 min-w-10 rounded-md border border-steel/15 px-3 py-1.5 text-sm text-steel hover:bg-paper"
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
                      className={`aspect-square min-h-10 rounded-md text-sm font-medium transition ${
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
          <input
            type="hidden"
            name="preferredWindow"
            value={FLEXIBLE_INSTALL_WINDOW}
          />

          <div>
            <p className="text-sm font-semibold text-steel">Preferred date</p>
            <p className="mt-1 text-sm text-slate">
              {selected
                ? new Date(`${selected}T12:00:00`).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Pick a day on the calendar"}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-fog">
              Exact install time is confirmed by Loksy after you book — we
              don&apos;t promise a clock window up front.
            </p>
          </div>

          <AddressAutocomplete showApt={false} showState={false} />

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
