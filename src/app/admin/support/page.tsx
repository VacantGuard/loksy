import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  listAllLockboxes,
  listAllSupportRequests,
  listAllUsers,
} from "@/lib/db";
import { formatAdminDate } from "@/lib/admin-format";

export const metadata = {
  title: "Admin · Support",
};

export default async function AdminSupportPage() {
  await requireAdmin();
  const [tickets, users, boxes] = await Promise.all([
    listAllSupportRequests(),
    listAllUsers(),
    listAllLockboxes(),
  ]);

  const owners = new Map(
    users.filter((u) => (u.role ?? "owner") === "owner").map((u) => [u.id, u]),
  );
  const labels = new Map(boxes.map((b) => [b.id, b.label]));
  const open = tickets.filter((t) => t.status !== "resolved");
  const resolved = tickets.filter((t) => t.status === "resolved");

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">Support</h1>
      <p className="mt-2 text-sm text-slate">
        Chat threads with owners. Open a conversation to reply in-thread.
      </p>

      <div className="mt-6 flex flex-wrap gap-4 text-sm text-steel">
        <p>
          <span className="font-semibold text-ink">{open.length}</span> open
        </p>
        <p>
          <span className="font-semibold text-ink">{resolved.length}</span> resolved
        </p>
      </div>

      <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
        {tickets.length === 0 ? (
          <li className="py-6 text-sm text-fog">No support threads yet.</li>
        ) : (
          tickets.map((ticket) => {
            const owner = owners.get(ticket.ownerId);
            const last = ticket.messages[ticket.messages.length - 1];
            return (
              <li key={ticket.id}>
                <Link
                  href={`/admin/support/${ticket.id}`}
                  className="block py-5 transition hover:bg-white/60"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{ticket.subject}</p>
                      <p className="mt-2 max-w-2xl text-sm text-slate">
                        {last?.body || ticket.message || "No messages yet."}
                      </p>
                      <p className="mt-2 text-sm text-fog">
                        {owner ? (
                          <span className="text-lake">
                            {owner.name} · {owner.email}
                          </span>
                        ) : (
                          ticket.ownerId
                        )}
                        {ticket.lockboxId
                          ? ` · ${labels.get(ticket.lockboxId) || "Lockbox"}`
                          : ""}
                        {" · "}
                        {formatAdminDate(ticket.updatedAt)} ·{" "}
                        {ticket.messages.length} message
                        {ticket.messages.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                        ticket.status === "resolved"
                          ? "status-active"
                          : ticket.status === "in_progress"
                            ? "status-installed"
                            : "status-ordered"
                      }`}
                    >
                      {ticket.status.replace("_", " ")}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
