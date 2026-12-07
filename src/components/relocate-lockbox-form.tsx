"use client";

import { useActionState, useEffect, useState } from "react";
import {
  relocateOwnedLockbox,
  type ActionState,
} from "@/app/actions/terminal";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import type { Lockbox } from "@/lib/types";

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

export function RelocateLockboxForm({ box }: { box: Lockbox }) {
  const [selected, setSelected] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    relocateOwnedLockbox,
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
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="lockboxId" value={box.id} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Label (optional)
        </span>
        <input
          className="input-field"
          name="label"
          defaultValue={box.label}
          placeholder="e.g. Back door unit B"
        />
      </label>
      <AddressAutocomplete
        defaults={{
          addressLine1: box.addressLine1,
          city: box.city,
          state: box.state,
          zip: box.zip,
        }}
      />
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Preferred setup date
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
        <legend className="mb-1.5 text-sm font-semibold text-steel">
          Time window
        </legend>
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
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Notes
        </span>
        <textarea
          className="input-field min-h-20"
          name="notes"
          placeholder="Access notes for the new location…"
        />
      </label>
      {state.error ? (
        <p className="text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        className="btn-primary"
        disabled={pending || !selected}
      >
        {pending ? "Relocating…" : "Relocate this lock"}
      </button>
    </form>
  );
}
