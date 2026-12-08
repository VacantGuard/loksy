import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import {
  getOpenInstallOrderForLockbox,
  isOwnerLockboxPaid,
  listInstallRequests,
  listLockboxes,
} from "@/lib/db";
import { setInstallStatus } from "@/app/actions/terminal";

export const metadata = {
  title: "Scheduled setups",
};

export const instant = false;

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

export default async function SchedulePage() {
  const owner = await requireOwner();
  const [requests, boxes, allBoxes] = await Promise.all([
    listInstallRequests(owner.id),
    listLockboxes(owner.id),
    listLockboxes(owner.id, { includeUnpaid: true }),
  ]);

  const boxesById = new Map(boxes.map((b) => [b.id, b]));
  const allBoxesById = new Map(allBoxes.map((b) => [b.id, b]));
  const upcoming = requests.filter((r) => r.status === "scheduled");
  const past = requests.filter((r) => r.status !== "scheduled");

  const upcomingRows = await Promise.all(
    upcoming.map(async (job) => {
      const paidBox = job.lockboxId
        ? boxesById.get(job.lockboxId)
        : undefined;
      const reservedBox = job.lockboxId
        ? allBoxesById.get(job.lockboxId)
        : undefined;
      const unpaid =
        !!job.lockboxId &&
        !(await isOwnerLockboxPaid(owner.id, job.lockboxId));
      const openOrder =
        unpaid && job.lockboxId
          ? await getOpenInstallOrderForLockbox(owner.id, job.lockboxId)
          : null;
      const purchase =
        openOrder?.checkoutKind === "convert"
          ? "convert"
          : openOrder?.checkoutKind === "additional"
            ? "additional"
            : "1";
      return {
        job,
        box: paidBox ?? reservedBox,
        paidBox,
        unpaid,
        purchase,
      };
    }),
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Scheduled setups
          </h1>
          <p className="mt-2 text-sm text-slate">
            Virtual lock activations sync to Loksy ops; status updates show here when
            admins complete or cancel them.
          </p>
        </div>
        <Link href="/terminal/install" className="btn-primary !px-4 !py-2.5 text-sm">
          Activate lock
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-ink">Upcoming</h2>
        {upcomingRows.length === 0 ? (
          <div className="mt-4 border border-dashed border-steel/20 px-5 py-10 text-center">
            <p className="text-slate">No installs on the calendar.</p>
            <Link href="/terminal/install" className="btn-lake mt-4 inline-flex">
              Schedule an install
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {upcomingRows.map(({ job, box, paidBox, unpaid, purchase }) => (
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
                        {formatDate(job.preferredDate)}
                      </span>
                      {" · "}
                      {WINDOW_LABELS[job.preferredWindow] || job.preferredWindow}
                    </p>
                    {job.notes ? (
                      <p className="mt-1 text-sm text-fog">{job.notes}</p>
                    ) : null}
                  </div>
                  <span className="inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide status-ordered">
                    {unpaid ? "Awaiting payment" : "Scheduled"}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {unpaid && job.lockboxId ? (
                    <Link
                      href={`/terminal/billing?purchase=${purchase}&box=${encodeURIComponent(job.lockboxId)}`}
                      className="rounded-md border border-lake/30 bg-lake/5 px-3 py-2 text-sm font-medium text-lake hover:bg-lake/10"
                    >
                      Complete payment
                    </Link>
                  ) : paidBox ? (
                    <Link
                      href={`/terminal/boxes/${paidBox.id}`}
                      className="rounded-md border border-steel/15 px-3 py-2 text-sm text-steel hover:bg-white"
                    >
                      View lockbox
                    </Link>
                  ) : null}
                  <form action={setInstallStatus.bind(null, job.id, "canceled")}>
                    <button
                      type="submit"
                      className="rounded-md border border-steel/15 px-3 py-2 text-sm text-danger hover:bg-white"
                    >
                      Cancel
                    </button>
                  </form>
                  <p className="w-full text-xs text-fog">
                    {unpaid
                      ? "Virtual lock is reserved — it appears in your terminal after payment succeeds."
                      : "Loksy ops marks installs completed after the visit."}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-ink">Past</h2>
        {past.length === 0 ? (
          <p className="mt-3 text-sm text-fog">No completed or canceled installs yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {[...past].reverse().map((job) => {
              const box = job.lockboxId ? boxesById.get(job.lockboxId) : undefined;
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
                      {formatDate(job.preferredDate)} ·{" "}
                      {WINDOW_LABELS[job.preferredWindow] || job.preferredWindow}
                    </p>
                    <p className="mt-1 text-sm text-fog">
                      {job.city}, {job.state} {job.zip}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                        job.status === "completed"
                          ? "status-active"
                          : "bg-mist text-steel"
                      }`}
                    >
                      {job.status}
                    </span>
                    {box ? (
                      <Link
                        href={`/terminal/boxes/${box.id}`}
                        className="text-sm font-medium text-lake hover:text-lake-deep"
                      >
                        Open
                      </Link>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
