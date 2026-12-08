"use client";

import { useActionState, useState } from "react";
import {
  setMasterUnlockCode,
  type ActionState,
} from "@/app/actions/terminal";

export function MasterCodeForm({
  lockboxId,
  currentCode,
}: {
  lockboxId: string;
  currentCode?: string;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    setMasterUnlockCode,
    {},
  );
  const [custom, setCustom] = useState("");

  return (
    <section className="mt-6 border border-steel/10 bg-loksy-white p-5">
      <h2 className="text-lg font-semibold text-ink">Master unlock code</h2>
      <p className="mt-2 text-sm text-slate">
        {currentCode
          ? "Mint a new 4-digit code or set a custom one. Update the physical lockbox to match."
          : "Mint a random 4-digit unlock code, or choose your own. Set the same code on the physical lockbox."}
      </p>

      {currentCode ? (
        <p className="mt-3 text-sm text-steel">
          Current code:{" "}
          <span className="font-mono font-semibold tracking-[0.14em] text-ink">
            {currentCode}
          </span>
        </p>
      ) : null}

      {state.error ? (
        <p className="mt-3 text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="mt-3 text-sm text-ok" role="status">
          {state.success}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-3">
        <form action={action}>
          <input type="hidden" name="lockboxId" value={lockboxId} />
          <input type="hidden" name="mode" value="mint" />
          <button type="submit" className="btn-primary" disabled={pending}>
            {pending ? "Saving…" : currentCode ? "Mint new code" : "Mint 4-digit code"}
          </button>
        </form>
      </div>

      <form action={action} className="mt-5 flex flex-wrap items-end gap-3">
        <input type="hidden" name="lockboxId" value={lockboxId} />
        <input type="hidden" name="mode" value="custom" />
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Custom 4-digit code
          </span>
          <input
            className="input-field font-mono tracking-[0.2em]"
            name="code"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            minLength={4}
            placeholder="4829"
            value={custom}
            onChange={(e) =>
              setCustom(e.target.value.replace(/\D/g, "").slice(0, 4))
            }
            required
          />
        </label>
        <button
          type="submit"
          className="btn-secondary-light"
          disabled={pending || custom.length !== 4}
        >
          {pending ? "Saving…" : "Set custom code"}
        </button>
      </form>
    </section>
  );
}
