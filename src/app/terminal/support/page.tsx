import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listLockboxes, listSupportRequests } from "@/lib/db";
import { SupportForm } from "./support-form";

export const metadata = {
  title: "Support",
};

export const instant = false;

function preview(messages: { body: string }[], fallback?: string) {
  const last = messages[messages.length - 1];
  return last?.body || fallback || "";
}

export default async function SupportPage() {
  const owner = await requireOwner();
  const [boxes, requests] = await Promise.all([
    listLockboxes(owner.id),
    listSupportRequests(owner.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Support</h1>
      <p className="mt-2 text-sm text-slate">
        Chat with Loksy ops about lockboxes, codes, remounts, and replacements.
        Replies show up in the same thread.
      </p>

      <div className="mt-8">
        <SupportForm
          boxes={boxes.map((b) => ({
            id: b.id,
            label: `${b.label} — ${b.addressLine1}`,
          }))}
        />
      </div>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-ink">Conversations</h2>
        {requests.length === 0 ? (
          <p className="mt-3 text-sm text-fog">No support threads yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {requests.map((req) => (
              <li key={req.id}>
                <Link
                  href={`/terminal/support/${req.id}`}
                  className="block py-4 transition hover:bg-white/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-ink">{req.subject}</p>
                    <span className="text-xs font-semibold uppercase tracking-wide text-lake">
                      {req.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate">
                    {preview(req.messages, req.message)}
                  </p>
                  <p className="mt-2 text-xs text-fog">
                    {new Date(req.updatedAt).toLocaleString("en-US", {
                      timeZone: "America/Chicago",
                    })}{" "}
                    CT · {req.messages.length} message
                    {req.messages.length === 1 ? "" : "s"}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
