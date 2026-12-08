"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    key: "book",
    image: "/how/book-activation.jpg",
    alt: "Book Activation — schedule a Chicago address and activation date in Loksy",
  },
  {
    key: "live",
    image: "/how/go-live.jpg",
    alt: "Go Live — Loksy lockbox ordered, set up, and active at your address",
  },
  {
    key: "keys",
    image: "/how/issue-keys.jpg",
    alt: "Issue Virtual Keys — mint and revoke guest, cleaner, and contractor codes",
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
          </li>
        ))}
      </ol>
    </div>
  );
}
