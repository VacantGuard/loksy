import Link from "next/link";

export const metadata = {
  title: "Reset password",
};

export const instant = false;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string; done?: string }>;
}) {
  const params = await searchParams;
  const token = (params.token || "").trim();
  const done = params.done === "1";

  return (
    <main className="flex flex-1 items-center justify-center bg-paper px-4 py-10 sm:px-5 sm:py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="font-display text-2xl font-bold text-ink">
          Loksy
        </Link>
        <h1 className="mt-6 text-2xl font-semibold text-ink">Reset password</h1>
        <p className="mt-2 text-sm text-slate">
          Choose a new password for your Loksy account.
        </p>
        <div className="mt-8 rounded-xl border border-steel/10 bg-loksy-white p-4 shadow-[0_20px_50px_-35px_rgba(16,20,26,0.5)] sm:p-6">
          {done ? (
            <div className="space-y-4">
              <p className="text-sm text-steel" role="status">
                Password updated. You can sign in with your new password.
              </p>
              <Link href="/login" className="btn-lake inline-flex w-full justify-center">
                Sign in
              </Link>
            </div>
          ) : !token ? (
            <div className="space-y-4">
              <p className="text-sm text-danger" role="alert">
                This reset link is missing or incomplete. Request a new one.
              </p>
              <Link
                href="/forgot-password"
                className="btn-lake inline-flex w-full justify-center"
              >
                Request reset link
              </Link>
            </div>
          ) : (
            <form action="/api/auth/reset-password" method="post" className="space-y-4">
              <input type="hidden" name="token" value={token} />
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-steel">
                  New password
                </span>
                <input
                  className="input-field"
                  type="password"
                  name="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-steel">
                  Confirm password
                </span>
                <input
                  className="input-field"
                  type="password"
                  name="confirm"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </label>
              {params.error === "mismatch" ? (
                <p className="text-sm text-danger" role="alert">
                  Passwords do not match.
                </p>
              ) : null}
              {params.error === "weak" ? (
                <p className="text-sm text-danger" role="alert">
                  Use a password of at least 8 characters.
                </p>
              ) : null}
              {params.error === "invalid" ? (
                <p className="text-sm text-danger" role="alert">
                  This reset link is invalid or expired. Request a new one.
                </p>
              ) : null}
              {params.error === "server" ? (
                <p className="text-sm text-danger" role="alert">
                  Could not reset password — try again in a moment.
                </p>
              ) : null}
              <button type="submit" className="btn-lake w-full">
                Update password
              </button>
              <p className="text-sm text-fog">
                <Link
                  href="/forgot-password"
                  className="font-semibold text-lake hover:text-lake-deep"
                >
                  Request a new link
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
