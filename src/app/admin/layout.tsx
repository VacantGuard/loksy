import { Suspense } from "react";
import { headers } from "next/headers";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/auth";

export const instant = false;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-paper lg:flex-row">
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
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || "/admin";

  return (
    <>
      <AdminNav admin={admin} pathname={pathname} />
      <div className="flex-1 px-5 py-8 md:px-8 md:py-10">{children}</div>
    </>
  );
}
