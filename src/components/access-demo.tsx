"use client";

import { useState } from "react";

type SampleKey = {
  id: string;
  name: string;
  role: string;
  active: boolean;
};

const SAMPLE_CODE = "4821";

const INITIAL_KEYS: SampleKey[] = [
  { id: "agent", name: "Jordan Lee", role: "Listing agent", active: true },
  { id: "maint", name: "Northside Maintenance", role: "Crew", active: true },
  { id: "contractor", name: "Apex Remodeling", role: "Contractor", active: true },
];

export function AccessDemo() {
  const [revealed, setRevealed] = useState(false);
  const [keys, setKeys] = useState(INITIAL_KEYS);

  function toggleKey(id: string) {
    setKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, active: !k.active } : k)),
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-steel/10 bg-loksy-white shadow-[0_16px_40px_rgba(20,35,61,0.06)]">
      <div className="border-b border-steel/10 bg-paper/70 px-4 py-3 sm:px-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
          Sample demo · fictional data
        </p>
        <p className="mt-1 font-semibold text-ink">
          Wicker Park storefront · 1569 N Milwaukee Ave
        </p>
        <p className="mt-1 text-sm text-slate">
          Local-only preview — not connected to live accounts or real codes.
        </p>
      </div>

      <div className="grid gap-0 md:grid-cols-2">
        <div className="border-b border-steel/10 p-4 sm:p-5 md:border-b-0 md:border-r">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-steel">Virtual lock</p>
            <span className="inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide status-active">
              Active
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-fog">
            Sample master code
          </p>
          <div className="mt-2 flex items-center gap-3">
            <p className="font-display text-3xl font-bold tracking-[0.2em] text-ink">
              {revealed ? SAMPLE_CODE : "••••"}
            </p>
            <button
              type="button"
              className="rounded-md border border-steel/15 px-3 py-1.5 text-sm font-medium text-steel hover:bg-paper"
              onClick={() => setRevealed((v) => !v)}
              aria-pressed={revealed}
            >
              {revealed ? "Hide" : "Reveal"}
            </button>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate">
            Revoking a virtual key stops digital sharing from the terminal. It does
            not change the mechanical combination on the physical lockbox — that
            code may still work until someone updates it on site.
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-sm font-semibold text-steel">Sample access</p>
          <ul className="mt-3 divide-y divide-steel/10 border-y border-steel/10">
            {keys.map((key) => (
              <li
                key={key.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium text-ink">{key.name}</p>
                  <p className="text-sm text-fog">{key.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleKey(key.id)}
                  className={`rounded-md border px-3 py-1.5 text-sm font-medium transition ${
                    key.active
                      ? "border-danger/25 bg-danger/5 text-danger"
                      : "border-ok/25 bg-ok/5 text-ok"
                  }`}
                  aria-pressed={!key.active}
                >
                  {key.active ? "Revoke" : "Enable"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
