import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth-form";
import { getCurrentAccount } from "@/lib/auth";

export const metadata = {
  title: "Sign in",
};

export const instant = false;

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-paper px-4 py-10 sm:px-5 sm:py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="font-display text-2xl font-bold text-ink">
          Loksy
        </Link>
        <h1 className="mt-6 text-2xl font-semibold text-ink">Sign in</h1>
        <p className="mt-2 text-sm text-slate">
          Owner terminal for customers. Admin terminal for Loksy ops.
        </p>
        <div className="mt-8 rounded-xl border border-steel/10 bg-loksy-white p-4 shadow-[0_20px_50px_-35px_rgba(16,20,26,0.5)] sm:p-6">
          <Suspense fallback={<p className="text-sm text-fog">Loading…</p>}>
            <LoginGate />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function LoginGate() {
  const account = await getCurrentAccount();
  if (account?.role === "admin") redirect("/admin");
  if (account?.role === "owner") redirect("/terminal");
  return <LoginForm />;
}
