import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const instant = false;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-paper lg:flex-row">
      <Suspense
        fallback={
          <aside className="w-full bg-steel px-5 py-8 text-white/50 lg:min-h-screen lg:w-64">
            Loading admin…
          </aside>
        }
      >
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </div>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <>
      <AdminNav admin={admin} />
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-5 sm:py-8 md:px-8 md:py-10">
        {children}
      </div>
    </>
  );
}
