import Link from "next/link";

export function SiteHeader({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <header
      className={`absolute inset-x-0 top-0 z-20 ${light ? "text-ink" : "text-white"}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:gap-3 sm:px-5 sm:py-5 md:px-8">
        <Link
          href="/"
          className="font-display shrink-0 text-xl font-bold tracking-tight sm:text-2xl md:text-[1.7rem]"
        >
          Loksy
        </Link>
        <nav className="flex min-w-0 items-center gap-2 text-sm font-medium sm:gap-3 md:gap-6">
          <a
            href="/#how"
            className={`hidden sm:inline ${light ? "text-slate hover:text-ink" : "text-white/75 hover:text-white"}`}
          >
            How it works
          </a>
          <Link
            href="/login"
            className={`shrink-0 ${light ? "text-slate hover:text-ink" : "text-white/75 hover:text-white"}`}
          >
            <span className="sm:hidden">Sign in</span>
            <span className="hidden sm:inline">Owner sign in</span>
          </Link>
          <a
            href="/#schedule"
            className="btn-primary !min-h-0 shrink-0 !px-3 !py-2 text-sm cta-pulse md:!px-4 md:!py-2.5"
          >
            <span className="sm:hidden">Schedule</span>
            <span className="hidden sm:inline">Schedule install</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
