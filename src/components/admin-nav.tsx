"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";
import type { Admin } from "@/lib/auth";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/pricing", label: "Pricing" },
  { href: "/admin/installs", label: "Installs" },
  { href: "/admin/lockboxes", label: "Lockboxes" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/support", label: "Support" },
  { href: "/admin/integrations", label: "Integrations" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === "/admin";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNav({ admin }: { admin: Admin }) {
  const pathname = usePathname() || "/admin";

  return (
    <aside className="sticky top-0 z-30 flex w-full flex-col border-b border-steel/20 bg-steel text-white lg:static lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:border-steel/40">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-5 lg:block">
        <div>
          <Link
            href="/admin"
            className="font-display text-xl font-bold tracking-tight"
          >
            Loksy
          </Link>
          <p className="hidden text-xs text-brass-soft lg:mt-2 lg:block">
            Admin terminal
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

      <div className="nav-scroll-fade nav-scroll-fade-admin lg:contents">
        <nav
          className="nav-scroll flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0"
          aria-label="Admin terminal"
        >
          {LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`min-h-10 shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-brass text-ink"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto hidden border-t border-white/10 px-5 py-4 lg:block">
        <p className="truncate text-sm font-medium">{admin.name}</p>
        <p className="truncate text-xs text-white/50">{admin.email}</p>
        <form action={logout} className="mt-3">
          <button type="submit" className="text-sm text-brass-soft hover:text-brass">
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
