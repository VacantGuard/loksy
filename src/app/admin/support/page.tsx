import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  listAllLockboxes,
  listAllSupportRequests,
  listAllUsers,
} from "@/lib/db";
import { setAdminSupportStatus } from "@/app/actions/admin";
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
        Tickets submitted from the owner terminal. Status changes email the owner
        and update their support list.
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
          <li className="py-6 text-sm text-fog">No support tickets yet.</li>
        ) : (
          tickets.map((ticket) => {
            const owner = owners.get(ticket.ownerId);
            return (
              <li key={ticket.id} className="py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{ticket.subject}</p>
                    <p className="mt-2 max-w-2xl text-sm text-slate">
                      {ticket.message}
                    </p>
                    <p className="mt-2 text-sm text-fog">
                      {owner ? (
                        <Link
                          href={`/admin/customers/${owner.id}`}
                          className="text-lake hover:underline"
                        >
                          {owner.name} · {owner.email}
                        </Link>
                      ) : (
                        ticket.ownerId
                      )}
                      {ticket.lockboxId
                        ? ` · ${labels.get(ticket.lockboxId) || "Lockbox"}`
                        : ""}
                      {" · "}
                      {formatAdminDate(ticket.createdAt)}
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
                {ticket.status !== "resolved" ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {ticket.status === "open" ? (
                      <form
                        action={setAdminSupportStatus.bind(
                          null,
                          ticket.id,
                          "in_progress",
                        )}
                      >
                        <button
                          type="submit"
                          className="rounded-md border border-lake/30 bg-lake/10 px-3 py-2 text-sm text-lake-deep"
                        >
                          Mark in progress
                        </button>
                      </form>
                    ) : null}
                    <form
                      action={setAdminSupportStatus.bind(
                        null,
                        ticket.id,
                        "resolved",
                      )}
                    >
                      <button
                        type="submit"
                        className="rounded-md border border-steel/15 px-3 py-2 text-sm text-steel hover:bg-white"
                      >
                        Resolve
                      </button>
                    </form>
                  </div>
                ) : null}
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
