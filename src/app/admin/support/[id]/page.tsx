import Link from "next/link";
import { notFound } from "next/navigation";
import {
  replyAdminSupport,
  setAdminSupportStatus,
} from "@/app/actions/admin";
import { SupportReplyForm } from "@/components/support-reply-form";
import { SupportThread } from "@/components/support-thread";
import { requireAdmin } from "@/lib/auth";
import { formatAdminDate } from "@/lib/admin-format";
import {
  findUserById,
  getLockboxById,
  getSupportRequest,
} from "@/lib/db";

export const metadata = {
  title: "Admin · Support thread",
};

export const instant = false;

export default async function AdminSupportThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const thread = await getSupportRequest(id);
  if (!thread) notFound();

  const [owner, box] = await Promise.all([
    findUserById(thread.ownerId),
    thread.lockboxId ? getLockboxById(thread.lockboxId) : null,
  ]);

  const reply = replyAdminSupport.bind(null, thread.id);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/support"
        className="text-sm font-medium text-lake hover:text-lake-deep"
      >
        ← All support
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            {thread.subject}
          </h1>
          <p className="mt-2 text-sm text-slate">
            {owner ? (
              <Link
                href={`/admin/customers/${owner.id}`}
                className="text-lake hover:underline"
              >
                {owner.name} · {owner.email}
              </Link>
            ) : (
              thread.ownerId
            )}
            {box ? ` · ${box.label}` : ""}
            {" · "}
            Updated {formatAdminDate(thread.updatedAt)}
          </p>
        </div>
        <span
          className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
            thread.status === "resolved"
              ? "status-active"
              : thread.status === "in_progress"
                ? "status-installed"
                : "status-ordered"
          }`}
        >
          {thread.status.replace("_", " ")}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {thread.status === "open" ? (
          <form
            action={setAdminSupportStatus.bind(null, thread.id, "in_progress")}
          >
            <button
              type="submit"
              className="rounded-md border border-lake/30 bg-lake/10 px-3 py-2 text-sm text-lake-deep"
            >
              Mark in progress
            </button>
          </form>
        ) : null}
        {thread.status !== "resolved" ? (
          <form
            action={setAdminSupportStatus.bind(null, thread.id, "resolved")}
          >
            <button
              type="submit"
              className="rounded-md border border-steel/15 px-3 py-2 text-sm text-steel hover:bg-white"
            >
              Resolve
            </button>
          </form>
        ) : (
          <form action={setAdminSupportStatus.bind(null, thread.id, "open")}>
            <button
              type="submit"
              className="rounded-md border border-steel/15 px-3 py-2 text-sm text-steel hover:bg-white"
            >
              Reopen
            </button>
          </form>
        )}
      </div>

      <div className="mt-8 rounded-xl border border-steel/10 bg-paper/60 p-4 sm:p-5">
        <SupportThread messages={thread.messages} viewerRole="admin" />
      </div>

      <div className="mt-6 border border-steel/10 bg-loksy-white p-4 sm:p-5">
        <SupportReplyForm
          action={reply}
          placeholder="Reply to the owner…"
          submitLabel="Send to owner"
        />
      </div>
    </div>
  );
}
