"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    key: "book",
    title: "Book Activation",
    body: "Pick a date and Chicago address. We line up setup so your virtual lock is ready for that place.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: "live",
    title: "Go Live",
    body: "Ordered → set up → active. Every virtual lock shows with its address in your owner terminal.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    key: "keys",
    title: "Issue Virtual Keys",
    body: "Mint codes for key holders yourself. Revoke or rotate anytime without swapping hardware.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="8" cy="10" r="3.5" />
        <path d="M11 10h10v3M17 10v3M20 10v3" strokeLinecap="round" />
      </svg>
    ),
  },
] as const;

export function HowSteps() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={visible ? "how-steps is-visible" : "how-steps"}>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map((item, index) => (
          <li
            key={item.key}
            className="how-step"
            style={{ transitionDelay: `${index * 100}ms` }}
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-lake/10 text-lake">
              {item.icon}
            </span>
            <h3 className="mt-4 text-xl font-semibold text-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate md:text-base">
              {item.body}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
