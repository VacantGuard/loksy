"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function SiteHeader({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const preferLight = tone === "light";
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(preferLight);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 18);
      setPastHero(preferLight || y > window.innerHeight * 0.72);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [preferLight]);

  const lightChrome = pastHero;
  const linkClass = lightChrome
    ? "text-slate hover:text-ink"
    : "text-white/75 hover:text-white";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition duration-300 ${
        scrolled
          ? lightChrome
            ? "border-b border-steel/10 bg-loksy-white/92 text-ink backdrop-blur-md"
            : "border-b border-white/10 bg-ink/70 text-white backdrop-blur-md"
          : lightChrome
            ? "text-ink"
            : "text-white"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:gap-3 sm:px-5 sm:py-5 md:px-8">
        <Link
          href="/"
          className={`font-display shrink-0 text-xl font-bold tracking-tight sm:text-2xl md:text-[1.7rem] ${
            lightChrome ? "text-ink" : "text-white"
          }`}
        >
          Loksy
        </Link>
        <nav className="flex min-w-0 items-center gap-2 text-sm font-medium sm:gap-3 md:gap-6">
          <a href="/#capabilities" className={`hidden md:inline ${linkClass}`}>
            Capabilities
          </a>
          <a href="/#how" className={`hidden sm:inline ${linkClass}`}>
            How it works
          </a>
          <Link href="/login" className={`shrink-0 ${linkClass}`}>
            <span className="sm:hidden">Sign in</span>
            <span className="hidden sm:inline">Owner sign in</span>
          </Link>
          <a
            href="/#schedule"
            className="btn-primary !min-h-0 shrink-0 !px-3 !py-2 text-sm cta-pulse md:!px-4 md:!py-2.5"
          >
            <span className="sm:hidden">Activate</span>
            <span className="hidden sm:inline">Activate lock</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
