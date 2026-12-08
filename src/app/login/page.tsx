import Link from "next/link";
import { LoginForm } from "@/components/auth-form";

export const metadata = {
  title: "Sign in",
};

export const instant = false;

export default function LoginPage() {
  // Keep this page fully static-friendly: no session/cookies during render.
  // Successful login still redirects via the server action.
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
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
