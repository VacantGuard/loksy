"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { requestInstall, type ActionState } from "@/app/actions/terminal";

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
];

export default function InstallRequestPage() {
  const [selected, setSelected] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    requestInstall,
    {},
  );

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setMin(formatISODate(today));
    setMax(formatISODate(addDays(today, 60)));
    setSelected(formatISODate(addDays(today, 2)));
  }, []);

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm">
        <Link href="/terminal/schedule" className="font-medium text-lake hover:text-lake-deep">
          ← Scheduled installs
        </Link>
      </p>
      <h1 className="font-display mt-4 text-3xl font-bold text-ink">Request install</h1>
      <p className="mt-2 text-sm text-slate">
        Schedule another Loksy lockbox. We install anywhere you specify in Chicago.
      </p>

      <form action={action} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Label (optional)
          </span>
          <input className="input-field" name="label" placeholder="e.g. Back door unit B" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Street address
          </span>
          <input className="input-field" name="addressLine1" required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Apt / suite
          </span>
          <input className="input-field" name="addressLine2" />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block sm:col-span-1">
            <span className="mb-1.5 block text-sm font-semibold text-steel">City</span>
            <input className="input-field" name="city" defaultValue="Chicago" required />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-steel">State</span>
            <input className="input-field" name="state" defaultValue="IL" required />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-steel">ZIP</span>
            <input className="input-field" name="zip" required />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Preferred date
          </span>
          <input
            className="input-field"
            type="date"
            name="preferredDate"
            min={min || undefined}
            max={max || undefined}
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            required
          />
        </label>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-steel">Time window</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {WINDOWS.map((w) => (
              <label
                key={w.value}
                className="flex cursor-pointer items-center gap-2 rounded-md border border-steel/15 px-3 py-2.5 text-sm has-[:checked]:border-lake has-[:checked]:bg-lake/10"
              >
                <input
                  type="radio"
                  name="preferredWindow"
                  value={w.value}
                  defaultChecked={w.value === "morning"}
                  required
                />
                {w.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">Notes</span>
          <textarea
            className="input-field min-h-24"
            name="notes"
            placeholder="Gate codes, mounting preference, contact on site…"
          />
        </label>

        {state.error ? (
          <p className="text-sm text-danger" role="alert">
            {state.error}
          </p>
        ) : null}

        <button type="submit" className="btn-primary" disabled={pending || !selected}>
          {pending ? "Scheduling…" : "Schedule install"}
        </button>
      </form>
    </div>
  );
}
