"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    key: "book",
    image: "/how/book-activation.jpg",
    alt: "Book activation — choose an address and schedule lockbox setup with Loksy",
    title: "Book activation",
    body: "Choose an address and schedule setup. Loksy confirms exact install timing with you.",
  },
  {
    key: "live",
    image: "/how/go-live.jpg",
    alt: "Go live — installed lockbox appears in the Loksy owner dashboard",
    title: "Go live",
    body: "Once installed, the lockbox appears in your owner dashboard as a digital lock.",
  },
  {
    key: "keys",
    image: "/how/issue-keys.jpg",
    alt: "Issue digital keys — share and manage digital access permissions",
    title: "Issue digital keys",
    body: "Share and manage digital access permissions — revoke anytime from the terminal.",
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
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={visible ? "how-steps is-visible" : "how-steps"}>
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
          How it works
        </p>
        <h2 className="font-display mt-3 text-3xl font-bold text-ink md:text-4xl">
          Install. Manage. Share.
        </h2>
        <p className="mt-3 text-base text-slate md:text-lg">
          Three steps from booking to digital keys — same Loksy brand end to end.
        </p>
      </div>
      <ol className="grid gap-6 sm:gap-8 md:grid-cols-3 md:gap-5 lg:gap-7">
        {STEPS.map((item, index) => (
          <li
            key={item.key}
            className="how-step"
            style={{ transitionDelay: `${index * 100}ms` }}
          >
            <div className="overflow-hidden rounded-xl border border-steel/10 bg-paper/40">
              <Image
                src={item.image}
                alt={item.alt}
                width={935}
                height={1024}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="aspect-[4/5] h-auto w-full object-cover object-top"
                priority={index === 0}
              />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-brass">
              Step {index + 1}
            </p>
            <h3 className="font-display mt-1.5 text-xl font-semibold text-ink">
              {item.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate md:text-base">
              {item.body}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
