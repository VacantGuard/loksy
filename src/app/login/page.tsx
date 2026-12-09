import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";

export const metadata = {
  title: "Sign in",
};

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; email?: string }>;
}) {
  const account = await getCurrentAccount();
  if (account) {
    redirect(account.role === "admin" ? "/admin" : "/terminal");
  }

  const params = await searchParams;
  const email = (params.email || "").trim();
  // No client LoginForm / server-action imports — keeps GET /login free of db/Turso.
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
          <form
            action="/api/auth/login"
            method="post"
            className="space-y-4"
            autoComplete="on"
          >
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">
                Email
              </span>
              <input
                className="input-field"
                type="email"
                name="email"
                required
                autoComplete="username"
                defaultValue={email}
                key={email || "login-email"}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center justify-between gap-3 text-sm font-semibold text-steel">
                <span>Password</span>
                <Link
                  href={
                    email
                      ? `/forgot-password?email=${encodeURIComponent(email)}`
                      : "/forgot-password"
                  }
                  className="font-medium text-lake hover:text-lake-deep"
                >
                  Forgot password?
                </Link>
              </span>
              <input
                className="input-field"
                type="password"
                name="password"
                required
                autoComplete="current-password"
              />
            </label>
            {params.error === "invalid" ? (
              <p className="text-sm text-danger" role="alert">
                Invalid email or password.
              </p>
            ) : null}
            {params.error === "server" ? (
              <p className="text-sm text-danger" role="alert">
                Sign-in failed — try again in a moment.
              </p>
            ) : null}
            <button type="submit" className="btn-lake w-full">
              Sign in
            </button>
            <p className="text-sm text-fog">
              New here?{" "}
              <Link
                href="/signup"
                className="font-semibold text-lake hover:text-lake-deep"
              >
                Create owner account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
