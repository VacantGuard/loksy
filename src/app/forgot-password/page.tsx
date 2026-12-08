import Link from "next/link";

export const metadata = {
  title: "Forgot password",
};

export const instant = false;

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string; email?: string }>;
}) {
  const params = await searchParams;
  const email = (params.email || "").trim();
  const sent = params.sent === "1";

  return (
    <main className="flex flex-1 items-center justify-center bg-paper px-4 py-10 sm:px-5 sm:py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="font-display text-2xl font-bold text-ink">
          Loksy
        </Link>
        <h1 className="mt-6 text-2xl font-semibold text-ink">Forgot password</h1>
        <p className="mt-2 text-sm text-slate">
          Enter your account email and we&apos;ll send a reset link if it exists.
        </p>
        <div className="mt-8 rounded-xl border border-steel/10 bg-loksy-white p-4 shadow-[0_20px_50px_-35px_rgba(16,20,26,0.5)] sm:p-6">
          {sent ? (
            <div className="space-y-4">
              <p className="text-sm text-steel" role="status">
                If that email is on file, a reset link is on its way. Check your
                inbox and spam folder.
              </p>
              <Link href="/login" className="btn-lake inline-flex w-full justify-center">
                Back to sign in
              </Link>
            </div>
          ) : (
            <form action="/api/auth/forgot-password" method="post" className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-steel">
                  Email
                </span>
                <input
                  className="input-field"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  defaultValue={email}
                  key={email || "forgot-email"}
                />
              </label>
              {params.error === "invalid" ? (
                <p className="text-sm text-danger" role="alert">
                  Enter a valid email address.
                </p>
              ) : null}
              {params.error === "server" ? (
                <p className="text-sm text-danger" role="alert">
                  Could not send a reset email — try again in a moment.
                </p>
              ) : null}
              <button type="submit" className="btn-lake w-full">
                Send reset link
              </button>
              <p className="text-sm text-fog">
                Remembered it?{" "}
                <Link href="/login" className="font-semibold text-lake hover:text-lake-deep">
                  Sign in
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
