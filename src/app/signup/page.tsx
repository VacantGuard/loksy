import Link from "next/link";

export const metadata = {
  title: "Create owner account",
};

export const instant = false;

type Search = {
  error?: string;
  preferredDate?: string;
  preferredWindow?: string;
  addressLine1?: string;
  city?: string;
  zip?: string;
  state?: string;
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;
  const hasInstallIntent = Boolean(params.preferredDate && params.addressLine1);

  // No client SignupForm / server-action imports — keeps GET /signup free of db/Turso.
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
          <form action="/api/auth/signup" method="post" className="space-y-4">
            {hasInstallIntent ? (
              <div className="rounded-md border border-lake/25 bg-lake/5 px-3 py-3 text-sm text-steel">
                After signup you&apos;ll continue to purchase for{" "}
                <strong className="text-ink">{params.addressLine1}</strong> on{" "}
                <strong className="text-ink">{params.preferredDate}</strong>.
                <input type="hidden" name="intentDate" value={params.preferredDate} />
                <input type="hidden" name="intentWindow" value={params.preferredWindow || ""} />
                <input type="hidden" name="intentAddress" value={params.addressLine1} />
                <input type="hidden" name="intentCity" value={params.city || ""} />
                <input type="hidden" name="intentZip" value={params.zip || ""} />
                <input type="hidden" name="intentState" value={params.state || "IL"} />
              </div>
            ) : null}

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">Full name</span>
              <input className="input-field" name="name" required autoComplete="name" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">Email</span>
              <input className="input-field" type="email" name="email" required autoComplete="email" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-steel">Password</span>
              <input
                className="input-field"
                type="password"
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
            <label className="flex items-start gap-2.5 text-sm text-steel">
              <input
                type="checkbox"
                name="acceptTerms"
                value="1"
                required
                className="mt-1 h-4 w-4 shrink-0 rounded border-steel/30 text-lake focus:ring-lake"
              />
              <span>
                I agree to the{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-lake hover:text-lake-deep"
                >
                  Terms and Conditions
                </Link>
                .
              </span>
            </label>
            {params.error === "invalid" ? (
              <p className="text-sm text-danger" role="alert">
                Name, email, a password of at least 8 characters, and accepting
                the Terms are required.
              </p>
            ) : null}
            {params.error === "exists" ? (
              <p className="text-sm text-danger" role="alert">
                An account with that email already exists.
              </p>
            ) : null}
            {params.error === "server" ? (
              <p className="text-sm text-danger" role="alert">
                Could not create account — try again in a moment.
              </p>
            ) : null}
            <button type="submit" className="btn-primary w-full">
              {hasInstallIntent
                ? "Create account & continue to purchase"
                : "Create owner account"}
            </button>
            <p className="text-sm text-fog">
              Already an owner?{" "}
              <Link href="/login" className="font-semibold text-lake hover:text-lake-deep">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
