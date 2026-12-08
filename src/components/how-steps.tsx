"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    key: "book",
    image: "/how/book-activation.jpg",
    alt: "Book activation — pick a date for Loksy to install your lockbox",
    title: "Book activation",
    body: "Pick a date, we install lockbox and input code you select.",
  },
  {
    key: "live",
    image: "/how/go-live.jpg",
    alt: "Go Live — Loksy lockbox ordered, set up, and active at your address",
    title: "Go live",
    body: "We mount the lockbox and set it up at your Chicago address.",
  },
  {
    key: "keys",
    image: "/how/issue-keys.jpg",
    alt: "Issue Virtual Keys — mint and revoke guest, cleaner, and contractor codes",
    title: "Issue virtual keys",
    body: "Share live codes from your terminal — revoke anytime.",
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
      <ol className="grid gap-6 sm:gap-8 md:grid-cols-3 md:gap-5 lg:gap-7">
        {STEPS.map((item, index) => (
          <li
            key={item.key}
            className="how-step"
            style={{ transitionDelay: `${index * 100}ms` }}
          >
            <Image
              src={item.image}
              alt={item.alt}
              width={935}
              height={1024}
              sizes="(max-width: 768px) 100vw, 33vw"
              className="h-auto w-full"
              priority={index === 0}
            />
            <h3 className="font-display mt-4 text-xl font-semibold text-ink">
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
