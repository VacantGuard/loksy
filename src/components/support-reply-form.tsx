"use client";

import { useActionState } from "react";

type ReplyState = {
  error?: string;
  success?: string;
};

export function SupportReplyForm({
  action,
  placeholder = "Write a reply…",
  submitLabel = "Send reply",
  disabled = false,
}: {
  action: (prev: ReplyState, formData: FormData) => Promise<ReplyState>;
  placeholder?: string;
  submitLabel?: string;
  disabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState<ReplyState, FormData>(
    action,
    {},
  );

  return (
    <form action={formAction} className="space-y-3">
      <label className="block">
        <span className="sr-only">Reply</span>
        <textarea
          className="input-field min-h-24"
          name="body"
          required
          disabled={disabled || pending}
          placeholder={placeholder}
        />
      </label>
      {state.error ? (
        <p className="text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-ok" role="status">
          {state.success}
        </p>
      ) : null}
      <button
        type="submit"
        className="btn-lake"
        disabled={disabled || pending}
      >
        {pending ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
