import Link from "next/link";

export function SiteHeader({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <header
      className={`absolute inset-x-0 top-0 z-20 ${light ? "text-ink" : "text-white"}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 md:px-8">
        <Link
          href="/"
          className="font-display text-2xl font-bold tracking-tight md:text-[1.7rem]"
        >
          Loksy
        </Link>
        <nav className="flex items-center gap-3 text-sm font-medium md:gap-6">
          <a
            href="/#how"
            className={`hidden sm:inline ${light ? "text-slate hover:text-ink" : "text-white/75 hover:text-white"}`}
          >
            How it works
          </a>
          <Link
            href="/login"
            className={light ? "text-slate hover:text-ink" : "text-white/75 hover:text-white"}
          >
            Owner sign in
          </Link>
          <a href="/#schedule" className="btn-primary !px-3 !py-2 text-sm cta-pulse md:!px-4 md:!py-2.5">
            Schedule install
          </a>
        </nav>
      </div>
    </header>
  );
}
