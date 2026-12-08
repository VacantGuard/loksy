"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";

export function SiteHeader({ tone = "light" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = light
    ? "text-slate hover:text-ink"
    : "text-white/75 hover:text-white";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition duration-300 ${
        scrolled
          ? light
            ? "border-b border-steel/10 bg-loksy-white/92 text-ink backdrop-blur-md"
            : "border-b border-white/10 bg-ink/70 text-white backdrop-blur-md"
          : light
            ? "text-ink"
            : "text-white"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-5 sm:py-4 md:px-8">
        <BrandLogo size="nav" onDark={!light} priority />
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <a href="/#features" className={linkClass}>
            Features
          </a>
          <a href="/#pricing" className={linkClass}>
            Pricing
          </a>
          <a href="/#how" className={linkClass}>
            How it works
          </a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="/#how"
            className={`hidden text-sm font-medium sm:inline md:hidden ${linkClass}`}
          >
            How it works
          </a>
          <Link
            href="/login"
            className={`shrink-0 rounded-xl border px-3 py-2 text-sm font-semibold transition sm:px-4 ${
              light
                ? "border-steel/25 bg-loksy-white/80 text-ink hover:bg-loksy-white"
                : "border-white/30 text-white hover:bg-white/10"
            }`}
          >
            <span className="sm:hidden">Sign in</span>
            <span className="hidden sm:inline">Log in</span>
          </Link>
          <a
            href="/#schedule"
            className="btn-primary !min-h-0 shrink-0 !px-3 !py-2 text-sm cta-pulse md:!px-4 md:!py-2.5"
          >
            <span className="sm:hidden">Activate</span>
            <span className="hidden sm:inline">Activate Lock</span>
          </a>
        </div>
      </div>
    </header>
  );
}
