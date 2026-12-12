import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import {
  getLockbox,
  getLockboxRelocationStatus,
  getOpenInstallOrderForLockbox,
  isOwnerLockboxPaid,
} from "@/lib/db";
import { StatusBadge } from "@/components/status-badge";
import { DigitalLock } from "@/components/digital-lock";
import { MasterCodeForm } from "@/components/master-code-form";
import { RelocateLockboxForm } from "@/components/relocate-lockbox-form";
import {
  deleteLockboxInstallPhoto,
  removeOwnedLockbox,
  uploadLockboxInstallPhoto,
} from "@/app/actions/terminal";
import { LockboxPhotos } from "@/components/lockbox-photos";

export const metadata = {
  title: "Digital lock",
};

/** params + searchParams are URL-specific — allow blocking navigations. */
export const instant = false;

export default async function BoxDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ relocated?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const owner = await requireOwner();
  const box = await getLockbox(owner.id, id);
  if (!box) notFound();

  const paid = await isOwnerLockboxPaid(owner.id, id);
  if (!paid) {
    const openOrder = await getOpenInstallOrderForLockbox(owner.id, id);
    const purchase =
      openOrder?.checkoutKind === "convert"
        ? "convert"
        : openOrder?.checkoutKind === "additional"
          ? "additional"
          : "1";
    redirect(
      `/terminal/billing?purchase=${purchase}&box=${encodeURIComponent(id)}`,
    );
  }

  const relocation = await getLockboxRelocationStatus(owner.id, id);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/terminal" className="text-sm font-medium text-lake hover:text-lake-deep">
        ← All digital locks
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lake">
            Digital lock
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

      {query.relocated === "1" ? (
        <p className="mt-4 rounded-md border border-ok/20 bg-ok/10 px-3 py-2 text-sm text-ok">
          Lock relocated — setup is scheduled for the new address. Unlock code clears until it goes live again.
        </p>
      ) : null}

      <div className="mt-8">
        <DigitalLock
          label={box.label}
          code={box.masterCode}
          status={box.status}
        />
      </div>

      <MasterCodeForm lockboxId={box.id} currentCode={box.masterCode} />

      <LockboxPhotos
        lockboxId={box.id}
        photos={box.photos ?? []}
        uploadAction={uploadLockboxInstallPhoto}
        deleteAction={deleteLockboxInstallPhoto}
        heading="Install photos"
        emptyLabel="Add a picture of where this lockbox is installed — owners can upload anytime."
      />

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
            Digital keys
          </dt>
          <dd className="mt-1 text-ink">{box.keyHolders.length}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-fog">
            Install photos
          </dt>
          <dd className="mt-1 text-ink">{(box.photos ?? []).length}</dd>
        </div>
      </dl>

      <section className="mt-10 border-t border-steel/10 pt-8">
        <h2 className="text-xl font-semibold text-ink">Relocate</h2>
        <p className="mt-2 text-sm text-slate">
          Move this lock to another address in our service area. Membership
          includes 1 complimentary relocation per active lockbox per billing
          month ({relocation.periodKey}) — no new lockbox purchase or $40
          install fee.
        </p>
        {relocation.complimentaryAvailable ? (
          <p className="mt-2 text-sm text-ok">
            Complimentary relocation available this period ({relocation.planName}
            ).
          </p>
        ) : relocation.pendingAmendable ? (
          <p className="mt-2 text-sm text-ok">
            A relocation setup is already scheduled for {relocation.periodKey}.
            You can update the destination below without using another monthly
            allowance.
          </p>
        ) : (
          <p className="mt-2 text-sm text-danger">
            This lockbox already used its complimentary relocation for{" "}
            {relocation.periodKey}. Another box’s unused allowance cannot cover
            it.
          </p>
        )}
        {relocation.complimentaryAvailable || relocation.pendingAmendable ? (
          <RelocateLockboxForm
            box={box}
            amendPending={relocation.pendingAmendable}
          />
        ) : null}
      </section>

      <section className="mt-10 border-t border-steel/10 pt-8">
        <h2 className="text-xl font-semibold text-ink">Remove lock</h2>
        <p className="mt-2 text-sm text-slate">
          Removes this digital lock from your account and cancels any open setup for it.
        </p>
        <form action={removeOwnedLockbox} className="mt-4">
          <input type="hidden" name="lockboxId" value={box.id} />
          <button
            type="submit"
            className="rounded-md border border-danger/30 px-4 py-2.5 text-sm font-semibold text-danger hover:bg-danger/5"
          >
            Remove from account
          </button>
        </form>
      </section>

      <div className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-ink">Digital keys</h2>
          <Link href="/terminal/access" className="text-sm font-medium text-lake">
            Mint keys
          </Link>
        </div>
        {box.keyHolders.length === 0 ? (
          <p className="mt-3 text-sm text-slate">No digital keys yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {box.keyHolders.map((holder) => (
              <li key={holder.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-ink">{holder.name}</p>
                  <p className="text-sm text-slate">
                    {[holder.email, holder.notes].filter(Boolean).join(" · ")}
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
