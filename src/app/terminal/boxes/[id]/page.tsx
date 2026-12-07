import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { getLockbox } from "@/lib/db";
import { StatusBadge } from "@/components/status-badge";
import { VirtualLock } from "@/components/virtual-lock";
import { setBoxStatus } from "@/app/actions/terminal";

export const metadata = {
  title: "Virtual lock",
};

export default async function BoxDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const owner = await requireOwner();
  const box = await getLockbox(owner.id, id);
  if (!box) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/terminal" className="text-sm font-medium text-lake hover:text-lake-deep">
        ← All virtual locks
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lake">
            Virtual lock
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-ink">{box.label}</h1>
          <p className="mt-2 text-slate">
            {box.addressLine1}
            {box.addressLine2 ? `, ${box.addressLine2}` : ""}
            <br />
            {box.city}, {box.state} {box.zip}
          </p>
        </div>
        <StatusBadge status={box.status} />
      </div>

      <div className="mt-8">
        <VirtualLock
          label={box.label}
          code={box.masterCode}
          status={box.status}
        />
      </div>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-fog">Status</dt>
          <dd className="mt-1 text-ink capitalize">{box.status}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-fog">
            Activation date
          </dt>
          <dd className="mt-1 text-ink">{box.installDate || "TBD"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-fog">
            Virtual keys
          </dt>
          <dd className="mt-1 text-ink">{box.keyHolders.length}</dd>
        </div>
      </dl>

      <div className="mt-8">
        <p className="text-sm font-semibold text-steel">Update status (demo controls)</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["ordered", "installed", "active"] as const).map((status) => (
            <form key={status} action={setBoxStatus.bind(null, box.id, status)}>
              <button
                type="submit"
                className={`rounded-md border px-3 py-2 text-sm capitalize ${
                  box.status === status
                    ? "border-lake bg-lake/10 text-lake-deep"
                    : "border-steel/15 text-steel hover:bg-white"
                }`}
              >
                Mark {status}
              </button>
            </form>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-ink">Virtual keys</h2>
          <Link href="/terminal/access" className="text-sm font-medium text-lake">
            Mint keys
          </Link>
        </div>
        {box.keyHolders.length === 0 ? (
          <p className="mt-3 text-sm text-slate">No virtual keys yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {box.keyHolders.map((holder) => (
              <li key={holder.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-ink">{holder.name}</p>
                  <p className="text-sm text-slate">
                    {[holder.phone, holder.email, holder.notes]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <p className="font-mono text-ink">{holder.code}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
