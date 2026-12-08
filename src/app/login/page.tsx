import { Suspense } from "react";
import { LoginForm } from "@/components/auth-form";
import { BrandLogo } from "@/components/brand-logo";
import { ClientRedirect } from "@/components/client-redirect";
import { getCurrentAccount } from "@/lib/auth";

export const metadata = {
  title: "Sign in",
};

export const instant = false;

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-paper px-4 py-10 sm:px-5 sm:py-16">
      <div className="w-full max-w-md">
        <BrandLogo href="/" size="sidebar" />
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
  // Client replace instead of redirect() — avoids Next/React #86060 negative
  // timestamp TypeError when this gate aborts during prerender measurement.
  if (account?.role === "admin") return <ClientRedirect href="/admin" />;
  if (account?.role === "owner") return <ClientRedirect href="/terminal" />;
  return <LoginForm />;
}
