"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { logout } from "@/app/actions/auth";
import { BrandLogo } from "@/components/brand-logo";

export type SiteHeaderAccount = {
  role: "owner" | "admin";
  name: string;
};

export function SiteHeader({
  tone = "light",
  account = null,
}: {
  tone?: "dark" | "light";
  account?: SiteHeaderAccount | null;
}) {
  const light = tone === "light";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = light
    ? "text-ink/80 hover:text-ink"
    : "text-white/80 hover:text-white";

  const terminalHref = account?.role === "admin" ? "/admin" : "/terminal";
  const terminalLabel =
    account?.role === "admin" ? "Admin terminal" : "Owner terminal";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 overflow-visible transition duration-300 ${
        light
          ? scrolled
            ? "border-b border-steel/10 bg-white/95 text-ink backdrop-blur-md"
            : "bg-white text-ink"
          : scrolled
            ? "border-b border-white/10 bg-ink/70 text-white backdrop-blur-md"
            : "text-white"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 overflow-visible px-4 py-2.5 sm:px-5 md:px-8">
        <BrandLogo wordmark size="nav" onDark={!light} priority />

        <div className="flex items-center gap-3 sm:gap-5 md:gap-7">
          <nav className="hidden items-center gap-6 text-[0.95rem] font-medium md:flex">
            <Link href="/#how" className={linkClass}>
              How it works
            </Link>
            <Link href="/#features" className={linkClass}>
              Features
            </Link>
            <Link href="/#pricing" className={linkClass}>
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {account ? (
              <>
                <Link
                  href={terminalHref}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    light
                      ? "border-ink/20 bg-white text-ink hover:border-ink/35"
                      : "border-white/35 text-white hover:bg-white/10"
                  }`}
                >
                  {terminalLabel}
                </Link>
                <form action={logout}>
                  <button
                    type="submit"
                    className={`shrink-0 rounded-full px-3 py-2 text-sm font-semibold transition ${
                      light
                        ? "text-steel hover:text-ink"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    light
                      ? "border-ink/20 bg-white text-ink hover:border-ink/35"
                      : "border-white/35 text-white hover:bg-white/10"
                  }`}
                >
                  Log in
                </Link>
                <Link
                  href="/#schedule"
                  className="shrink-0 rounded-full bg-brass px-4 py-2 text-sm font-semibold text-white transition hover:bg-brass-soft"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
