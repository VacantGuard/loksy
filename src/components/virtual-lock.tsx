"use client";

import { useEffect, useState } from "react";

type VirtualLockProps = {
  label: string;
  code?: string;
  status: "ordered" | "installed" | "active";
  compact?: boolean;
};

export function VirtualLock({
  label,
  code,
  status,
  compact = false,
}: VirtualLockProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [copied, setCopied] = useState(false);
  const live = status === "active";
  const ready = Boolean(code) && (status === "active" || status === "installed");

  useEffect(() => {
    if (!unlocked) setCopied(false);
  }, [unlocked]);

  async function copyCode() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={`virtual-lock-shell relative overflow-hidden border border-steel/10 ${
        compact ? "p-4" : "p-6 sm:p-8"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 virtual-lock-grid" aria-hidden />
      <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
        <button
          type="button"
          className={`virtual-lock-body group relative shrink-0 ${unlocked ? "is-open" : ""} ${
            live ? "is-live" : ""
          }`}
          onClick={() => ready && setUnlocked((v) => !v)}
          disabled={!ready}
          aria-pressed={unlocked}
          aria-label={
            ready
              ? unlocked
                ? "Hide master code"
                : "Reveal master code"
              : "Virtual lock not active yet"
          }
        >
          <span className="virtual-lock-shackle" aria-hidden />
          <span className="virtual-lock-face">
            <span className="virtual-lock-keyhole" aria-hidden />
            {live ? <span className="virtual-lock-pulse" aria-hidden /> : null}
          </span>
        </button>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lake">
            Virtual lock
          </p>
          <p className={`font-display font-bold text-ink ${compact ? "text-lg" : "text-2xl"}`}>
            {label}
          </p>
          <p className="mt-1 text-sm text-slate">
            {ready
              ? unlocked
                ? "Master code revealed — tap the lock to hide."
                : "Tap the lock to unlock and reveal the master code."
              : code
                ? "Code is set — activate the lock after install to reveal it here."
                : status === "ordered"
                  ? "Ordered — mint a 4-digit unlock code below anytime after payment."
                  : "Mint or set a 4-digit unlock code below."}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <p
              className={`font-mono tracking-[0.2em] ${
                compact ? "text-xl" : "text-3xl"
              } ${unlocked && code ? "text-ink" : "text-fog"}`}
            >
              {unlocked && code ? code : "••••"}
            </p>
            {unlocked && code ? (
              <button
                type="button"
                onClick={copyCode}
                className="rounded-md border border-lake/30 bg-lake/10 px-3 py-2 text-sm text-lake-deep"
              >
                {copied ? "Copied" : "Copy code"}
              </button>
            ) : null}
            {live ? (
              <span className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold uppercase tracking-wide text-ok">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ok" />
                Live
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
