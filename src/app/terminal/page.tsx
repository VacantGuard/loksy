import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { listLockboxes } from "@/lib/db";
import { StatusBadge } from "@/components/status-badge";

export const metadata = {
  title: "Digital locks",
};

export const instant = false;

export default async function TerminalHomePage() {
  const owner = await requireOwner();
  const boxes = await listLockboxes(owner.id);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Your digital locks</h1>
          <p className="mt-2 text-sm text-slate">
            Digital locks at every address — tap in to unlock codes and manage keys.
          </p>
        </div>
        <Link href="/terminal/install" className="btn-primary !px-4 !py-2.5 text-sm">
          {boxes.length === 0 ? "Activate lock" : "Add or relocate"}
        </Link>
      </div>

      {boxes.length === 0 ? (
        <div className="mt-10 border border-dashed border-steel/20 px-5 py-12 text-center">
          <p className="text-slate">No digital locks yet — activate your first one to purchase.</p>
          <Link href="/terminal/install" className="btn-lake mt-4 inline-flex">
            Activate & purchase
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-steel">
            Open a lock to manage codes, keys, and install photos — or use Add to
            buy ($90), convert your own lockbox ($5 with membership), or relocate
            (free with membership).
          </p>
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {boxes.map((box) => {
              const photoCount = box.photos?.length ?? 0;
              return (
              <li key={box.id}>
                <Link
                  href={`/terminal/boxes/${box.id}`}
                  className="flex flex-col gap-2 py-5 transition hover:bg-white/60 md:flex-row md:items-center md:justify-between md:gap-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink">{box.label}</p>
                      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-lake">
                        Digital
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate">
                      {box.addressLine1}
                      {box.addressLine2 ? `, ${box.addressLine2}` : ""}
                      <br />
                      {box.city}, {box.state} {box.zip}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={box.status} />
                    <span className="text-sm text-fog">
                      {box.keyHolders.length} key
                      {box.keyHolders.length === 1 ? "" : "s"} ·{" "}
                      {photoCount > 0
                        ? `${photoCount} photo${photoCount === 1 ? "" : "s"}`
                        : "Add install photos"}
                    </span>
                  </div>
                </Link>
              </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
