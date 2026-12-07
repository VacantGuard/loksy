import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listLockboxes } from "@/lib/db";
import { StatusBadge } from "@/components/status-badge";

export const metadata = {
  title: "Lockboxes",
};

export default async function TerminalHomePage() {
  const owner = await requireOwner();
  const boxes = await listLockboxes(owner.id);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Your lockboxes</h1>
          <p className="mt-2 text-sm text-slate">
            Addresses and status for every box on your owner account.
          </p>
        </div>
        <Link href="/terminal/install" className="btn-primary !py-2.5 !px-4 text-sm">
          Request install
        </Link>
      </div>

      {boxes.length === 0 ? (
        <div className="mt-10 border border-dashed border-steel/20 px-5 py-12 text-center">
          <p className="text-slate">No lockboxes yet.</p>
          <Link href="/terminal/install" className="btn-lake mt-4 inline-flex">
            Schedule your first install
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
          {boxes.map((box) => (
            <li key={box.id}>
              <Link
                href={`/terminal/boxes/${box.id}`}
                className="flex flex-col gap-2 py-5 transition hover:bg-white/60 md:flex-row md:items-center md:justify-between md:gap-6"
              >
                <div>
                  <p className="font-semibold text-ink">{box.label}</p>
                  <p className="mt-1 text-sm text-slate">
                    {box.addressLine1}
                    {box.addressLine2 ? `, ${box.addressLine2}` : ""}
                    <br />
                    {box.city}, {box.state} {box.zip}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={box.status} />
                  <span className="text-sm text-fog">
                    {box.keyHolders.length} key holder
                    {box.keyHolders.length === 1 ? "" : "s"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
