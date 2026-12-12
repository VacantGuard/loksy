"use client";

import { useEffect, useState } from "react";

const CAPABILITIES = [
  {
    id: "keys",
    chip: "Digital keys",
    title: "Digital keys on demand",
    body: "Issue short-lived codes for cleaners, crews, or family — revoke without a truck roll.",
    points: [
      "Mint a key in seconds",
      "Access codes sent by email",
      "Revoke anytime from the terminal",
      "No hardware swap when access changes",
    ],
  },
  {
    id: "codes",
    chip: "Live codes",
    title: "Live master codes",
    body: "Your digital lock stays tied to the Chicago address you manage, with a master code you control.",
    points: [
      "Instant code after activation",
      "Reveal and copy when you need it",
      "Status stays live in the owner terminal",
      "One lock per place you manage",
    ],
  },
  {
    id: "convert",
    chip: "Convert",
    title: "Convert a lockbox you own",
    body: "Already have hardware? Bring it onto Loksy as a digital lock instead of buying new.",
    points: [
      "Low conversion fee with membership",
      "Install covered for members",
      "Add a photo of where the lockbox sits",
      "Same owner terminal after conversion",
    ]
  },
  {
    id: "relocate",
    chip: "Relocate",
    title: "Relocate with membership",
    body: "Move a Loksy lock you already own — 1 complimentary relocation per active lockbox each billing month.",
    points: [
      "Book a preferred install date",
      "Codes clear until the lock is live again",
      "No repurchase for the same unit",
      "Built for landlords and multi-site owners",
    ],
  },
] as const;

export function CapabilityShowcase() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % CAPABILITIES.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {CAPABILITIES.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(index)}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                selected
                  ? "bg-lake text-white"
                  : "bg-loksy-white text-steel hover:bg-mist/60"
              }`}
              aria-pressed={selected}
            >
              {item.chip}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {CAPABILITIES.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(index)}
              className={`capability-panel text-left transition duration-300 ${
                selected ? "capability-panel-active" : ""
              }`}
              aria-pressed={selected}
            >
              <p className="font-display text-xs font-bold tracking-wide text-brass">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3
                className={`mt-3 font-display text-xl font-bold ${
                  selected ? "text-white" : "text-ink"
                }`}
              >
                {item.title}
              </h3>
              <p
                className={`mt-2 text-sm leading-relaxed ${
                  selected ? "text-white/80" : "text-slate"
                }`}
              >
                {item.body}
              </p>
              {selected ? (
                <ol className="mt-5 space-y-2 border-t border-white/20 pt-4">
                  {item.points.map((point, pointIndex) => (
                    <li
                      key={point}
                      className="flex gap-3 text-sm text-white/90"
                    >
                      <span className="font-display font-bold text-brass-soft">
                        {String(pointIndex + 1).padStart(2, "0")}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
