import { Suspense } from "react";
import { headers } from "next/headers";
import { TerminalNav } from "@/components/terminal-nav";
import { requireOwner } from "@/lib/auth";

export const instant = false;

export default function TerminalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-paper lg:flex-row">
      <Suspense fallback={<TerminalNavSkeleton />}>
        <TerminalShell>{children}</TerminalShell>
      </Suspense>
    </div>
  );
}

async function TerminalShell({ children }: { children: React.ReactNode }) {
  const owner = await requireOwner();
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || "/terminal";

  return (
    <>
      <TerminalNav owner={owner} pathname={pathname} />
      <div className="flex-1 px-5 py-8 md:px-8 md:py-10">{children}</div>
    </>
  );
}

function TerminalNavSkeleton() {
  return (
    <aside className="w-full bg-ink px-5 py-8 text-white/50 lg:min-h-screen lg:w-64">
      Loading terminal…
    </aside>
  );
}
