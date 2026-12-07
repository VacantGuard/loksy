import type { Metadata } from "next";
import { Suspense } from "react";
import { TerminalNav } from "@/components/terminal-nav";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const instant = false;

export default function TerminalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-paper lg:flex-row">
      <Suspense fallback={<TerminalNavSkeleton />}>
        <TerminalShell>{children}</TerminalShell>
      </Suspense>
    </div>
  );
}

async function TerminalShell({ children }: { children: React.ReactNode }) {
  const owner = await requireOwner();

  return (
    <>
      <TerminalNav owner={owner} />
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-5 sm:py-8 md:px-8 md:py-10">
        {children}
      </div>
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
