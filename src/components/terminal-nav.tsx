"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";
import type { Owner } from "@/lib/auth";

const LINKS = [
  { href: "/terminal", label: "Virtual locks", short: "Locks" },
  { href: "/terminal/schedule", label: "Scheduled setups", short: "Schedule" },
  { href: "/terminal/install", label: "Activate lock", short: "Activate" },
  { href: "/terminal/access", label: "Virtual keys", short: "Keys" },
  { href: "/terminal/support", label: "Support", short: "Support" },
  { href: "/terminal/billing", label: "Billing", short: "Billing" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/terminal") {
    return pathname === "/terminal" || pathname.startsWith("/terminal/boxes");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function TerminalNav({
  owner,
  boxCount = 0,
}: {
  owner: Owner;
  boxCount?: number;
}) {
  const pathname = usePathname() || "/terminal";

  return (
    <aside className="sticky top-0 z-30 flex w-full flex-col border-b border-steel/10 bg-ink text-white lg:static lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:border-steel/30">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-5 lg:block">
        <div>
          <Link href="/" className="font-display text-xl font-bold tracking-tight">
            Loksy
          </Link>
          <p className="hidden text-xs text-white/55 lg:mt-2 lg:block">
            Owner terminal
          </p>
          <p className="mt-1 text-xs text-brass-soft lg:mt-2">
            {boxCount} lock{boxCount === 1 ? "" : "s"} owned
          </p>
        </div>
        <form action={logout} className="lg:hidden">
          <button
            type="submit"
            className="min-h-10 rounded-md px-2 text-sm text-brass-soft hover:text-brass"
          >
            Sign out
          </button>
        </form>
      </div>

      <div className="nav-scroll-fade lg:contents">
        <nav
          className="nav-scroll flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0"
          aria-label="Owner terminal"
        >
          {LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`min-h-10 shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-lake text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="lg:hidden">{link.short}</span>
                <span className="hidden lg:inline">{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto hidden border-t border-white/10 px-5 py-4 lg:block">
        <p className="truncate text-sm font-medium">{owner.name}</p>
        <p className="truncate text-xs text-white/50">{owner.email}</p>
        <form action={logout} className="mt-3">
          <button
            type="submit"
            className="text-sm text-brass-soft hover:text-brass"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
