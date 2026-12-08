"use client";

import { useActionState } from "react";
import { submitSupport, type ActionState } from "@/app/actions/terminal";

export function SupportForm({
  boxes,
}: {
  boxes: Array<{ id: string; label: string }>;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    submitSupport,
    {},
  );

  return (
    <form action={action} className="space-y-4 border border-steel/10 bg-loksy-white p-5">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Related lockbox (optional)
        </span>
        <select className="input-field" name="lockboxId" defaultValue="">
          <option value="">General / account</option>
          {boxes.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">Subject</span>
        <input
          className="input-field"
          name="subject"
          required
          placeholder="Won't open / need remount / replace battery…"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">Message</span>
        <textarea
          className="input-field min-h-28"
          name="message"
          required
          placeholder="Describe what’s going on — Loksy will reply in this thread."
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
      <button type="submit" className="btn-lake" disabled={pending}>
        {pending ? "Starting…" : "Start conversation"}
      </button>
    </form>
  );
}
