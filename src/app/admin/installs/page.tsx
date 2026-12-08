import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  listAllInstallRequests,
  listAllLockboxes,
  listAllUsers,
} from "@/lib/db";
import { setAdminInstallStatus } from "@/app/actions/admin";
import {
  formatAdminDate,
  INSTALL_WINDOW_LABELS,
} from "@/lib/admin-format";

export const metadata = {
  title: "Admin · Installs",
};

export default async function AdminInstallsPage() {
  await requireAdmin();
  const [requests, users, boxes] = await Promise.all([
    listAllInstallRequests(),
    listAllUsers(),
    listAllLockboxes(),
  ]);

  const owners = new Map(
    users.filter((u) => (u.role ?? "owner") === "owner").map((u) => [u.id, u]),
  );
  const lockboxesById = new Map(boxes.map((b) => [b.id, b]));

  const queued = requests.filter((r) => r.status === "scheduled");
  const other = requests.filter((r) => r.status !== "scheduled");

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">Install requests</h1>
      <p className="mt-2 text-sm text-slate">
        Live queue from owner terminal install requests. Completing or canceling
        emails the owner and updates their schedule.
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
              const box = job.lockboxId
                ? lockboxesById.get(job.lockboxId)
                : undefined;
              return (
                <li key={job.id} className="py-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">
                        {box?.label || job.addressLine1}
                      </p>
                      <p className="mt-1 text-sm text-slate">
                        {job.addressLine1}
                        {job.addressLine2 ? `, ${job.addressLine2}` : ""}
                        <br />
                        {job.city}, {job.state} {job.zip}
                      </p>
                      <p className="mt-2 text-sm text-steel">
                        <span className="font-semibold text-ink">
                          {formatAdminDate(job.preferredDate)}
                        </span>
                        {" · "}
                        {INSTALL_WINDOW_LABELS[job.preferredWindow] ||
                          job.preferredWindow}
                      </p>
                      <p className="mt-1 text-sm text-fog">
                        Owner:{" "}
                        {owner ? (
                          <Link
                            href={`/admin/customers/${owner.id}`}
                            className="text-lake hover:underline"
                          >
                            {owner.name} · {owner.email}
                          </Link>
                        ) : (
                          job.ownerId
                        )}
                      </p>
                      <p className="mt-1 text-sm text-steel">
                        Unlock code:{" "}
                        {box?.masterCode ? (
                          <span className="font-mono font-semibold text-ink">
                            {box.masterCode}
                          </span>
                        ) : (
                          <span className="text-fog">
                            Mints when install is marked completed
                          </span>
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
                    <Link
                      href={`/admin/customers/${job.ownerId}`}
                      className="rounded-md border border-steel/15 px-3 py-2 text-sm text-steel hover:bg-white"
                    >
                      Customer
                    </Link>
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
              const box = job.lockboxId
                ? lockboxesById.get(job.lockboxId)
                : undefined;
              return (
                <li
                  key={job.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-medium text-ink">
                      {box?.label || job.addressLine1}
                    </p>
                    <p className="mt-1 text-sm text-slate">
                      {formatAdminDate(job.preferredDate)} · {job.city}, {job.state}
                    </p>
                    <p className="mt-1 text-sm text-fog">
                      {owner ? (
                        <Link
                          href={`/admin/customers/${owner.id}`}
                          className="text-lake hover:underline"
                        >
                          {owner.name} · {owner.email}
                        </Link>
                      ) : (
                        "Unknown owner"
                      )}
                    </p>
                    {box?.masterCode ? (
                      <p className="mt-1 text-sm text-steel">
                        Unlock code:{" "}
                        <span className="font-mono font-semibold text-ink">
                          {box.masterCode}
                        </span>
                      </p>
                    ) : null}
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
