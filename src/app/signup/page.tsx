import Link from "next/link";
import { Suspense } from "react";
import { SignupForm } from "@/components/auth-form";
import { ClientRedirect } from "@/components/client-redirect";
import { getCurrentOwner } from "@/lib/auth";

export const metadata = {
  title: "Create owner account",
};

export const instant = false;

type Search = {
  preferredDate?: string;
  preferredWindow?: string;
  addressLine1?: string;
  city?: string;
  zip?: string;
  state?: string;
};

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-paper px-4 py-10 sm:px-5 sm:py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="font-display text-2xl font-bold text-ink">
          Loksy
        </Link>
        <h1 className="mt-6 text-2xl font-semibold text-ink">Create owner account</h1>
        <p className="mt-2 text-sm text-slate">
          One login for your lockboxes. Key holders get codes — they don&apos;t sign in.
        </p>
        <div className="mt-8 rounded-xl border border-steel/10 bg-loksy-white p-4 shadow-[0_20px_50px_-35px_rgba(16,20,26,0.5)] sm:p-6">
          <Suspense fallback={<p className="text-sm text-fog">Loading…</p>}>
            <SignupGate searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function SignupGate({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const defaults = await searchParams;
  const owner = await getCurrentOwner();
  // Client replace instead of redirect() — same Next/React #86060 workaround as login.
  if (owner) return <ClientRedirect href="/terminal" />;
  return <SignupForm defaults={defaults} />;
}
