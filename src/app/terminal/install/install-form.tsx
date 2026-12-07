"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import {
  relocateOwnedLockbox,
  requestInstall,
  type ActionState,
} from "@/app/actions/terminal";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import { formatMoney, newLockTotal, PRICING } from "@/lib/pricing";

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

type OwnedLockOption = {
  id: string;
  label: string;
  addressLine1: string;
  city: string;
  state: string;
  zip: string;
};

type Mode = "new" | "owned";

export function InstallForm({
  needsPurchase,
  existingCount,
  ownedLocks,
}: {
  needsPurchase: boolean;
  existingCount: number;
  ownedLocks: OwnedLockOption[];
}) {
  const [mode, setMode] = useState<Mode>(needsPurchase ? "new" : "new");
  const [ownedLockId, setOwnedLockId] = useState(ownedLocks[0]?.id || "");
  const [selected, setSelected] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const [newState, newAction, newPending] = useActionState<
    ActionState,
    FormData
  >(requestInstall, {});
  const [ownedState, ownedAction, ownedPending] = useActionState<
    ActionState,
    FormData
  >(relocateOwnedLockbox, {});

  const pending = newPending || ownedPending;
  const state = mode === "owned" ? ownedState : newState;
  const action = mode === "owned" ? ownedAction : newAction;
  const selectedOwned = ownedLocks.find((box) => box.id === ownedLockId);
  const usingOwned = mode === "owned" && existingCount > 0;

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
        <Link
          href="/terminal/schedule"
          className="font-medium text-lake hover:text-lake-deep"
        >
          ← Scheduled setups
        </Link>
      </p>
      <h1 className="font-display mt-4 text-3xl font-bold text-ink">
        {needsPurchase ? "Activate virtual lock" : "Add or relocate a lock"}
      </h1>
      <p className="mt-2 text-sm text-slate">
        {needsPurchase
          ? "Reserve your first digital lock for a Chicago address — after you activate, you'll continue to purchase."
          : "Choose whether you're buying another lock or moving one you already own."}
      </p>

      {existingCount > 0 ? (
        <fieldset className="mt-6 space-y-3">
          <legend className="text-sm font-semibold text-steel">
            How are you placing this lock?
          </legend>
          <label
            className={`flex cursor-pointer gap-3 rounded-md border px-4 py-3 ${
              mode === "new"
                ? "border-lake bg-lake/10"
                : "border-steel/15 bg-loksy-white"
            }`}
          >
            <input
              type="radio"
              name="placementMode"
              value="new"
              checked={mode === "new"}
              onChange={() => setMode("new")}
              className="mt-1"
            />
            <span>
              <span className="block font-semibold text-ink">
                Buy a new virtual lock
              </span>
              <span className="mt-1 block text-sm text-slate">
                Buy a lockbox at market value ({formatMoney(PRICING.lockboxAmount)})
                plus {formatMoney(PRICING.installFeeAmount)} install —{" "}
                {formatMoney(newLockTotal())} total — then continue to checkout.
              </span>
            </span>
          </label>
          <label
            className={`flex cursor-pointer gap-3 rounded-md border px-4 py-3 ${
              mode === "owned"
                ? "border-lake bg-lake/10"
                : "border-steel/15 bg-loksy-white"
            }`}
          >
            <input
              type="radio"
              name="placementMode"
              value="owned"
              checked={mode === "owned"}
              onChange={() => setMode("owned")}
              className="mt-1"
            />
            <span>
              <span className="block font-semibold text-ink">
                Use a lock I already own
              </span>
              <span className="mt-1 block text-sm text-slate">
                Relocate an existing lock to a new address — free with your
                Loksy membership.
              </span>
            </span>
          </label>
        </fieldset>
      ) : null}

      {usingOwned ? (
        <div className="mt-4 border border-steel/10 bg-mist/30 px-4 py-3 text-sm text-steel">
          Membership includes free relocation. Unlock codes clear until the
          lock is live at the new address.
        </div>
      ) : existingCount > 0 && mode === "new" ? (
        <div className="mt-4 border border-lake/20 bg-lake/5 px-4 py-3 text-sm text-steel">
          This creates a <strong className="text-ink">new</strong> lockbox and
          charges{" "}
          <strong className="text-ink">{formatMoney(newLockTotal())}</strong> at
          checkout ({formatMoney(PRICING.lockboxAmount)} lockbox +{" "}
          {formatMoney(PRICING.installFeeAmount)} install).
        </div>
      ) : null}

      <form action={action} className="mt-8 space-y-4">
        {usingOwned ? (
          <>
            <input type="hidden" name="lockboxId" value={ownedLockId} />
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">
                Which lock are you moving?
              </span>
              <select
                className="input-field"
                value={ownedLockId}
                onChange={(e) => setOwnedLockId(e.target.value)}
                required
              >
                {ownedLocks.map((box) => (
                  <option key={box.id} value={box.id}>
                    {box.label} — {box.addressLine1}, {box.city}
                  </option>
                ))}
              </select>
            </label>
            {selectedOwned ? (
              <p className="text-sm text-fog">
                Currently at {selectedOwned.addressLine1}, {selectedOwned.city},{" "}
                {selectedOwned.state} {selectedOwned.zip}
              </p>
            ) : null}
          </>
        ) : null}

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Label (optional)
          </span>
          <input
            className="input-field"
            name="label"
            defaultValue={usingOwned ? selectedOwned?.label : undefined}
            key={usingOwned ? `label-${ownedLockId}` : "label-new"}
            placeholder="e.g. Back door unit B"
          />
        </label>
        <AddressAutocomplete />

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

        <button
          type="submit"
          className="btn-primary"
          disabled={
            pending || !selected || (usingOwned && !ownedLockId)
          }
        >
          {pending
            ? usingOwned
              ? "Relocating…"
              : "Continuing to checkout…"
            : usingOwned
              ? "Relocate owned lock"
              : needsPurchase
                ? "Activate & purchase"
                : `Buy new lock · ${formatMoney(newLockTotal())}`}
        </button>
      </form>
    </div>
  );
}
