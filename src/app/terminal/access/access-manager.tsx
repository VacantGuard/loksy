"use client";

import { useActionState, useState } from "react";
import {
  addAccessCode,
  deleteAccessCode,
  type ActionState,
} from "@/app/actions/terminal";
import type { KeyHolder } from "@/lib/types";

type BoxSummary = {
  id: string;
  label: string;
  address: string;
  masterCode?: string;
  keyHolders: KeyHolder[];
};

function mintCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function AccessManager({ boxes }: { boxes: BoxSummary[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    addAccessCode,
    {},
  );
  const [code, setCode] = useState("");

  if (boxes.length === 0) {
    return (
      <div className="space-y-3 border border-steel/10 bg-loksy-white p-5">
        <p className="text-slate">
          You need a virtual lock before you can mint keys.
        </p>
        <a href="/terminal/install" className="btn-lake inline-flex">
          Schedule a lockbox install
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <form action={action} className="space-y-4 border border-steel/10 bg-loksy-white p-5">
        <h2 className="text-lg font-semibold text-ink">Mint a virtual key</h2>
        <p className="text-sm text-slate">
          Access codes are emailed to the key holder — no phone or SMS.
        </p>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Virtual lock
          </span>
          <select
            className="input-field"
            name="lockboxId"
            required
            defaultValue={boxes[0].id}
          >
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label} — {b.address}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-steel">Name</span>
            <input className="input-field" name="name" required />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-steel">
              Email
            </span>
            <input
              className="input-field"
              type="email"
              name="email"
              required
              placeholder="keyholder@example.com"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-semibold text-steel">
              Access code
            </span>
            <div className="flex gap-2">
              <input
                className="input-field"
                name="code"
                required
                placeholder="4–8 digits"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button
                type="button"
                className="shrink-0 rounded-md border border-lake/30 bg-lake/10 px-3 text-sm text-lake-deep"
                onClick={() => setCode(mintCode())}
              >
                Mint
              </button>
            </div>
          </label>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">Notes</span>
          <input
            className="input-field"
            name="notes"
            placeholder="Vendor, cleaner, family…"
          />
        </label>
        {state.error ? (
          <p className="text-sm text-danger" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p className="text-sm text-ok" role="status">
            {state.success}
          </p>
        ) : null}
        <button type="submit" className="btn-lake" disabled={pending}>
          {pending ? "Minting…" : "Issue virtual key · email code"}
        </button>
      </form>

      {boxes.map((box) => (
        <section key={box.id}>
          <h3 className="font-semibold text-ink">{box.label}</h3>
          <p className="text-sm text-slate">{box.address}</p>
          {box.masterCode ? (
            <p className="mt-1 text-sm text-steel">
              Master code: <span className="font-mono">{box.masterCode}</span>
            </p>
          ) : null}
          {box.keyHolders.length === 0 ? (
            <p className="mt-3 text-sm text-fog">No virtual keys on this lock.</p>
          ) : (
            <ul className="mt-3 divide-y divide-steel/10 border-y border-steel/10">
              {box.keyHolders.map((holder) => (
                <li
                  key={holder.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium text-ink">{holder.name}</p>
                    <p className="text-sm text-slate">
                      {[holder.email, holder.notes].filter(Boolean).join(" · ")}
                    </p>
                    <p className="font-mono text-sm text-steel">{holder.code}</p>
                  </div>
                  <form action={deleteAccessCode}>
                    <input type="hidden" name="lockboxId" value={box.id} />
                    <input type="hidden" name="keyHolderId" value={holder.id} />
                    <button
                      type="submit"
                      className="text-sm text-danger hover:underline"
                    >
                      Revoke
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
