import Link from "next/link";
import { notFound } from "next/navigation";
import { replyOwnerSupport } from "@/app/actions/terminal";
import { SupportReplyForm } from "@/components/support-reply-form";
import { SupportThread } from "@/components/support-thread";
import { requireOwner } from "@/lib/auth";
import { getSupportRequest } from "@/lib/db";

export const metadata = {
  title: "Support conversation",
};

export const instant = false;

export default async function OwnerSupportThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const owner = await requireOwner();
  const thread = await getSupportRequest(id, owner.id);
  if (!thread) notFound();

  const reply = replyOwnerSupport.bind(null, thread.id);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/terminal/support"
        className="text-sm font-medium text-lake hover:text-lake-deep"
      >
        ← All conversations
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            {thread.subject}
          </h1>
          <p className="mt-2 text-sm text-slate">
            Chat with Loksy ops — replies stay in this thread.
          </p>
        </div>
        <span className="inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-lake">
          {thread.status.replace("_", " ")}
        </span>
      </div>

      <div className="mt-8 rounded-xl border border-steel/10 bg-paper/60 p-4 sm:p-5">
        <SupportThread messages={thread.messages} viewerRole="owner" />
      </div>

      <div className="mt-6 border border-steel/10 bg-loksy-white p-4 sm:p-5">
        {thread.status === "resolved" ? (
          <p className="mb-3 text-sm text-slate">
            This thread was marked resolved. Sending another message reopens it.
          </p>
        ) : null}
        <SupportReplyForm action={reply} />
      </div>
    </div>
  );
}
