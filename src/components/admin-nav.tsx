"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";
import type { Admin } from "@/lib/auth";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/payments", label: "Payments" },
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
    <aside className="flex w-full flex-col border-b border-steel/20 bg-steel text-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:border-steel/40">
      <div className="flex items-center justify-between px-5 py-5 lg:block">
        <Link href="/admin" className="font-display text-xl font-bold tracking-tight">
          Loksy
        </Link>
        <p className="hidden text-xs text-brass-soft lg:mt-2 lg:block">Admin terminal</p>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
        {LINKS.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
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

      <div className="mt-auto border-t border-white/10 px-5 py-4">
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
