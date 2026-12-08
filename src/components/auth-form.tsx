"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, signup, type AuthState } from "@/app/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, {});

  return (
    <form action={action} className="space-y-4">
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
          autoComplete="current-password"
        />
      </label>
      {state.error ? (
        <p className="text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" className="btn-lake w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-sm text-fog">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-lake hover:text-lake-deep">
          Create owner account
        </Link>
      </p>
    </form>
  );
}

export function SignupForm({
  defaults,
}: {
  defaults?: {
    preferredDate?: string;
    preferredWindow?: string;
    addressLine1?: string;
    city?: string;
    zip?: string;
    state?: string;
  };
}) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signup, {});
  const hasInstallIntent = Boolean(defaults?.preferredDate && defaults?.addressLine1);

  return (
    <form action={action} className="space-y-4">
      {hasInstallIntent ? (
        <div className="rounded-md border border-lake/25 bg-lake/5 px-3 py-3 text-sm text-steel">
          After signup you&apos;ll continue to purchase for{" "}
          <strong className="text-ink">{defaults?.addressLine1}</strong> on{" "}
          <strong className="text-ink">{defaults?.preferredDate}</strong>.
          <input type="hidden" name="intentDate" value={defaults?.preferredDate} />
          <input type="hidden" name="intentWindow" value={defaults?.preferredWindow} />
          <input type="hidden" name="intentAddress" value={defaults?.addressLine1} />
          <input type="hidden" name="intentCity" value={defaults?.city} />
          <input type="hidden" name="intentZip" value={defaults?.zip} />
          <input type="hidden" name="intentState" value={defaults?.state || "IL"} />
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
      {state.error ? (
        <p className="text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending
          ? "Creating account…"
          : hasInstallIntent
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
  );
}
