import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  listAllInstallRequests,
  listAllUsers,
  listLockboxes,
} from "@/lib/db";
import { setAdminInstallStatus } from "@/app/actions/admin";

export const metadata = {
  title: "Admin · Install requests",
};

const WINDOW_LABELS: Record<string, string> = {
  morning: "Morning · 8–12",
  afternoon: "Afternoon · 12–4",
  evening: "Evening · 4–7",
};

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function AdminInstallsPage() {
  await requireAdmin();
  const [requests, users] = await Promise.all([
    listAllInstallRequests(),
    listAllUsers(),
  ]);

  const owners = new Map(
    users.filter((u) => (u.role ?? "owner") === "owner").map((u) => [u.id, u]),
  );

  // Enrich with lockbox labels where possible
  const lockboxLabels = new Map<string, string>();
  for (const owner of owners.values()) {
    const boxes = await listLockboxes(owner.id);
    for (const box of boxes) {
      lockboxLabels.set(box.id, box.label);
    }
  }

  const queued = requests.filter((r) => r.status === "scheduled");
  const other = requests.filter((r) => r.status !== "scheduled");

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">Install requests</h1>
      <p className="mt-2 text-sm text-slate">
        All scheduled Loksy installs across owner accounts — ops view.
      </p>

      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        <p className="text-steel">
          <span className="font-semibold text-ink">{queued.length}</span> queued
        </p>
        <p className="text-steel">
          <span className="font-semibold text-ink">{other.length}</span> closed
        </p>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-ink">Queue</h2>
        {queued.length === 0 ? (
          <p className="mt-4 text-sm text-fog">No open install requests.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {queued.map((job) => {
              const owner = owners.get(job.ownerId);
              const label = job.lockboxId
                ? lockboxLabels.get(job.lockboxId)
                : undefined;
              return (
                <li key={job.id} className="py-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">
                        {label || job.addressLine1}
                      </p>
                      <p className="mt-1 text-sm text-slate">
                        {job.addressLine1}
                        {job.addressLine2 ? `, ${job.addressLine2}` : ""}
                        <br />
                        {job.city}, {job.state} {job.zip}
                      </p>
                      <p className="mt-2 text-sm text-steel">
                        <span className="font-semibold text-ink">
                          {formatDate(job.preferredDate)}
                        </span>
                        {" · "}
                        {WINDOW_LABELS[job.preferredWindow] || job.preferredWindow}
                      </p>
                      <p className="mt-1 text-sm text-fog">
                        Owner:{" "}
                        {owner ? (
                          <>
                            {owner.name} · {owner.email}
                          </>
                        ) : (
                          job.ownerId
                        )}
                      </p>
                      {job.notes ? (
                        <p className="mt-1 text-sm text-slate">Notes: {job.notes}</p>
                      ) : null}
                    </div>
                    <span className="inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide status-ordered">
                      Scheduled
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.lockboxId ? (
                      <Link
                        href={`/admin/lockboxes#${job.lockboxId}`}
                        className="rounded-md border border-steel/15 px-3 py-2 text-sm text-steel hover:bg-white"
                      >
                        View lockbox
                      </Link>
                    ) : null}
                    <form
                      action={setAdminInstallStatus.bind(null, job.id, "completed")}
                    >
                      <button
                        type="submit"
                        className="rounded-md border border-lake/30 bg-lake/10 px-3 py-2 text-sm text-lake-deep"
                      >
                        Mark completed
                      </button>
                    </form>
                    <form
                      action={setAdminInstallStatus.bind(null, job.id, "canceled")}
                    >
                      <button
                        type="submit"
                        className="rounded-md border border-steel/15 px-3 py-2 text-sm text-danger"
                      >
                        Cancel
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-ink">Completed & canceled</h2>
        {other.length === 0 ? (
          <p className="mt-3 text-sm text-fog">Nothing closed yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {[...other].reverse().map((job) => {
              const owner = owners.get(job.ownerId);
              const label = job.lockboxId
                ? lockboxLabels.get(job.lockboxId)
                : undefined;
              return (
                <li
                  key={job.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-medium text-ink">
                      {label || job.addressLine1}
                    </p>
                    <p className="mt-1 text-sm text-slate">
                      {formatDate(job.preferredDate)} · {job.city}, {job.state}
                    </p>
                    <p className="mt-1 text-sm text-fog">
                      {owner ? `${owner.name} · ${owner.email}` : "Unknown owner"}
                    </p>
                  </div>
                  <span
                    className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                      job.status === "completed"
                        ? "status-active"
                        : "bg-mist text-steel"
                    }`}
                  >
                    {job.status}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
