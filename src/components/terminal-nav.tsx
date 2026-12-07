import Link from "next/link";
import { logout } from "@/app/actions/auth";
import type { Owner } from "@/lib/auth";

const LINKS = [
  { href: "/terminal", label: "Lockboxes" },
  { href: "/terminal/schedule", label: "Scheduled installs" },
  { href: "/terminal/install", label: "Request install" },
  { href: "/terminal/access", label: "Codes & key holders" },
  { href: "/terminal/support", label: "Support" },
  { href: "/terminal/billing", label: "Billing" },
] as const;

export function TerminalNav({
  owner,
  pathname,
}: {
  owner: Owner;
  pathname: string;
}) {
  return (
    <aside className="flex w-full flex-col border-b border-steel/10 bg-ink text-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:border-steel/30">
      <div className="flex items-center justify-between px-5 py-5 lg:block">
        <Link href="/" className="font-display text-xl font-bold tracking-tight">
          Loksy
        </Link>
        <p className="hidden text-xs text-white/55 lg:mt-2 lg:block">Owner terminal</p>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
        {LINKS.map((link) => {
          const active =
            link.href === "/terminal"
              ? pathname === "/terminal" || pathname.startsWith("/terminal/boxes")
              : link.href === "/terminal/schedule"
                ? pathname === "/terminal/schedule" ||
                  pathname.startsWith("/terminal/schedule/")
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-lake text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 px-5 py-4">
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
