"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import {
  relocateOwnedLockbox,
  requestInstall,
  type ActionState,
} from "@/app/actions/terminal";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import {
  convertLockTotal,
  formatMoney,
  newLockTotal,
} from "@/lib/pricing";
import { FLEXIBLE_INSTALL_WINDOW } from "@/lib/admin-format";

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

type OwnedLockOption = {
  id: string;
  label: string;
  addressLine1: string;
  city: string;
  state: string;
  zip: string;
  complimentaryAvailable?: boolean;
  pendingAmendable?: boolean;
  periodKey?: string;
};

type Mode = "new" | "owned" | "convert";

type PricingAmounts = {
  lockboxAmount: number;
  installFeeAmount: number;
  conversionFeeAmount: number;
};

export function InstallForm({
  needsPurchase,
  existingCount,
  hasMembership,
  ownedLocks,
  pricing,
}: {
  needsPurchase: boolean;
  existingCount: number;
  hasMembership: boolean;
  ownedLocks: OwnedLockOption[];
  pricing: PricingAmounts;
}) {
  const [mode, setMode] = useState<Mode>("new");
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

  const usingOwned = mode === "owned" && existingCount > 0;
  const converting = mode === "convert";
  const pending = newPending || ownedPending;
  const state = usingOwned ? ownedState : newState;
  const action = usingOwned ? ownedAction : newAction;
  const selectedOwned = ownedLocks.find((box) => box.id === ownedLockId);
  const convertTotal = convertLockTotal(hasMembership, pricing);
  const buyTotal = newLockTotal(pricing);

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
        {needsPurchase ? "Activate virtual lock" : "Add, convert, or relocate"}
      </h1>
      <p className="mt-2 text-sm text-slate">
        Buy a new lockbox, convert a lockbox you already own into a Loksy
        virtual lock, or relocate one already on your account.
      </p>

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
              Lockbox at market value ({formatMoney(pricing.lockboxAmount)}) +{" "}
              {formatMoney(pricing.installFeeAmount)} install ={" "}
              {formatMoney(buyTotal)}.
            </span>
          </span>
        </label>
        <label
          className={`flex cursor-pointer gap-3 rounded-md border px-4 py-3 ${
            mode === "convert"
              ? "border-lake bg-lake/10"
              : "border-steel/15 bg-loksy-white"
          }`}
        >
          <input
            type="radio"
            name="placementMode"
            value="convert"
            checked={mode === "convert"}
            onChange={() => setMode("convert")}
            className="mt-1"
          />
          <span>
            <span className="block font-semibold text-ink">
              Convert a lockbox I already own
            </span>
            <span className="mt-1 block text-sm text-slate">
              Bring your own lockbox onto Loksy for{" "}
              {formatMoney(pricing.conversionFeeAmount)}
              {hasMembership
                ? " with membership (install included)."
                : ` + ${formatMoney(pricing.installFeeAmount)} install without membership (${formatMoney(convertTotal)} total).`}
            </span>
          </span>
        </label>
        {existingCount > 0 ? (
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
                Relocate a Loksy lock I already have
              </span>
              <span className="mt-1 block text-sm text-slate">
                Move a lock already on your account — free with membership.
              </span>
            </span>
          </label>
        ) : null}
      </fieldset>

      {usingOwned ? (
        <div className="mt-4 border border-steel/10 bg-mist/30 px-4 py-3 text-sm text-steel">
          {selectedOwned?.pendingAmendable ? (
            <>
              This lock already has a relocation setup scheduled for{" "}
              {selectedOwned.periodKey}. Submitting updates that destination —
              it does not use another monthly allowance.
            </>
          ) : selectedOwned?.complimentaryAvailable === false ? (
            <>
              This lock already used its complimentary relocation for{" "}
              {selectedOwned.periodKey}. Cancel the pending setup under Scheduled
              setups (if any), or wait until next billing month.
            </>
          ) : (
            <>
              Membership includes 1 complimentary relocation per active lockbox
              per billing month. Unlock codes clear until the lock is live at the
              new address.
            </>
          )}
        </div>
      ) : converting ? (
        <div className="mt-4 border border-lake/20 bg-lake/5 px-4 py-3 text-sm text-steel">
          Conversion fee:{" "}
          <strong className="text-ink">{formatMoney(convertTotal)}</strong>
          {hasMembership
            ? ` (${formatMoney(pricing.conversionFeeAmount)} with membership — install covered).`
            : ` (${formatMoney(pricing.conversionFeeAmount)} conversion + ${formatMoney(pricing.installFeeAmount)} install).`}{" "}
          Membership status:{" "}
          <strong className="text-ink">
            {hasMembership ? "active" : "not active"}
          </strong>
          .
        </div>
      ) : (
        <div className="mt-4 border border-lake/20 bg-lake/5 px-4 py-3 text-sm text-steel">
          New lockbox total:{" "}
          <strong className="text-ink">{formatMoney(buyTotal)}</strong> (
          {formatMoney(pricing.lockboxAmount)} lockbox +{" "}
          {formatMoney(pricing.installFeeAmount)} install).
        </div>
      )}

      <form action={action} className="mt-8 space-y-4">
        {!usingOwned ? (
          <input
            type="hidden"
            name="placement"
            value={converting ? "convert" : "new"}
          />
        ) : null}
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
            key={
              usingOwned
                ? `label-${ownedLockId}`
                : converting
                  ? "label-convert"
                  : "label-new"
            }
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

        <input
          type="hidden"
          name="preferredWindow"
          value={FLEXIBLE_INSTALL_WINDOW}
        />
        <p className="text-sm text-fog">
          Exact install time is confirmed by Loksy after you book — no clock
          window up front.
        </p>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Notes
          </span>
          <textarea
            className="input-field min-h-24"
            name="notes"
            placeholder={
              converting
                ? "Describe the lockbox you already own, mounting location…"
                : "Gate codes, mounting preference, contact on site…"
            }
          />
        </label>

        {converting ? (
          <div className="space-y-3 border border-steel/10 bg-mist/30 p-4">
            <p className="text-sm font-semibold text-ink">
              Photo of where your lockbox is located
            </p>
            <p className="text-sm text-slate">
              Optional — helps Loksy ops find it during conversion. JPEG, PNG,
              WebP, or GIF up to 5 MB.
            </p>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">
                Image
              </span>
              <input
                className="block w-full text-sm text-steel file:mr-3 file:rounded-md file:border file:border-steel/15 file:bg-mist/40 file:px-3 file:py-1.5 file:text-sm file:text-ink"
                type="file"
                name="photo"
                accept="image/jpeg,image/png,image/webp,image/gif"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">
                Caption (optional)
              </span>
              <input
                className="input-field"
                name="caption"
                placeholder="Front door, garage side, etc."
              />
            </label>
          </div>
        ) : null}

        {state.error ? (
          <p className="text-sm text-danger" role="alert">
            {state.error}
          </p>
        ) : null}

        <button
          type="submit"
          className="btn-primary"
          disabled={
            pending ||
            !selected ||
            (usingOwned && !ownedLockId) ||
            (usingOwned &&
              selectedOwned?.complimentaryAvailable === false &&
              !selectedOwned?.pendingAmendable)
          }
        >
          {pending
            ? usingOwned
              ? selectedOwned?.pendingAmendable
                ? "Updating…"
                : "Relocating…"
              : "Continuing to checkout…"
            : usingOwned
              ? selectedOwned?.pendingAmendable
                ? "Update relocation"
                : "Relocate owned lock"
              : converting
                ? `Convert lockbox · ${formatMoney(convertTotal)}`
                : needsPurchase
                  ? `Activate · ${formatMoney(buyTotal)}`
                  : `Buy new lock · ${formatMoney(buyTotal)}`}
        </button>
      </form>
    </div>
  );
}
