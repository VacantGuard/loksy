"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    step: "01",
    title: "Book Activation",
    body: "Pick a date and Chicago address. We line up setup so your virtual lock is ready for that place.",
    image: "/how/install.jpg",
    alt: "Laptop showing Loksy Book Activation calendar and Chicago address",
  },
  {
    step: "02",
    title: "Go Live",
    body: "Ordered → set up → active. Every virtual lock shows with its address in your owner terminal.",
    image: "/how/track.jpg",
    alt: "Loksy combination lockbox mounted and ready",
  },
  {
    step: "03",
    title: "Issue Virtual Keys",
    body: "Mint codes for key holders yourself. Revoke or rotate anytime without swapping hardware.",
    image: "/how/manage.jpg",
    alt: "Phone issuing guest and cleaner virtual keys in Loksy",
  },
] as const;

export function HowSteps() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={visible ? "how-steps is-visible" : "how-steps"}>
      <div className="relative hidden md:block">
        <svg
          className="how-path pointer-events-none absolute inset-x-8 top-[4.5rem] h-16 w-[calc(100%-4rem)]"
          viewBox="0 0 1000 80"
          fill="none"
          aria-hidden
        >
          <path
            d="M20 50 C 180 10, 320 70, 500 35 S 820 75, 980 30"
            stroke="currentColor"
            strokeWidth="3"
            className="text-mist"
          />
          <path
            d="M20 50 C 180 10, 320 70, 500 35 S 820 75, 980 30"
            stroke="currentColor"
            strokeWidth="3.5"
            className="how-path-draw text-lake"
          />
        </svg>
      </div>

      <ol className="relative mt-2 grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map((item, index) => {
          const selected = active === index;
          return (
            <li
              key={item.step}
              className={`how-step ${selected ? "is-active" : ""}`}
              style={{ transitionDelay: `${index * 120}ms` }}
            >
              <button
                type="button"
                className="w-full text-left"
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
              >
                <div className="relative mb-5 aspect-[4/3] overflow-hidden bg-mist">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 font-display text-4xl font-bold tracking-tight text-white/90 drop-shadow md:text-5xl">
                    {item.step}
                  </span>
                </div>
                <span className="mx-auto mb-3 hidden h-3 w-3 rounded-full bg-lake md:block how-node" />
                <h3 className="text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate md:text-base">
                  {item.body}
                </p>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
