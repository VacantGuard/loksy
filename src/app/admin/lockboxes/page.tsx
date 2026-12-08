import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  deleteAdminLockboxPhoto,
  uploadAdminLockboxPhoto,
} from "@/app/actions/admin";
import { listAllLockboxes, listAllUsers } from "@/lib/db";
import { StatusBadge } from "@/components/status-badge";
import { LockboxPhotos } from "@/components/lockbox-photos";

export const metadata = {
  title: "Admin · Lockboxes",
};

export default async function AdminLockboxesPage() {
  await requireAdmin();
  const [users, boxes] = await Promise.all([listAllUsers(), listAllLockboxes()]);
  const owners = new Map(users.map((u) => [u.id, u]));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">All lockboxes</h1>
      <p className="mt-2 text-sm text-slate">
        Fleet view across every owner account — add install photos to document
        where each box is mounted.
      </p>

      {boxes.length === 0 ? (
        <p className="mt-8 text-sm text-fog">No lockboxes yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
          {boxes.map((box) => {
            const owner = owners.get(box.ownerId);
            const photoCount = box.photos?.length ?? 0;
            return (
              <li key={box.id} id={box.id} className="scroll-mt-8 py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{box.label}</p>
                    <p className="mt-1 text-sm text-slate">
                      {box.addressLine1}
                      {box.addressLine2 ? `, ${box.addressLine2}` : ""}
                      <br />
                      {box.city}, {box.state} {box.zip}
                    </p>
                    <p className="mt-2 text-sm text-fog">
                      Owner:{" "}
                      {owner ? (
                        <Link
                          href={`/admin/customers/${owner.id}`}
                          className="text-lake hover:underline"
                        >
                          {owner.name} · {owner.email}
                        </Link>
                      ) : (
                        box.ownerId
                      )}
                    </p>
                    {box.installDate ? (
                      <p className="mt-1 text-sm text-steel">
                        Install date: {box.installDate}
                      </p>
                    ) : null}
                    <p className="mt-2 text-sm text-steel">
                      Unlock code:{" "}
                      {box.masterCode ? (
                        <span className="font-mono font-semibold text-ink">
                          {box.masterCode}
                        </span>
                      ) : (
                        <span className="text-fog">Not minted yet</span>
                      )}
                    </p>
                    {box.keyHolders.length > 0 ? (
                      <ul className="mt-2 space-y-1 text-sm text-steel">
                        {box.keyHolders.map((holder) => (
                          <li key={holder.id}>
                            Virtual key · {holder.name}
                            {holder.email ? ` · ${holder.email}` : ""}:{" "}
                            <span className="font-mono font-semibold text-ink">
                              {holder.code}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <p className="mt-1 text-sm text-steel">
                      {photoCount} install photo{photoCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <StatusBadge status={box.status} />
                </div>
                <LockboxPhotos
                  lockboxId={box.id}
                  photos={box.photos ?? []}
                  uploadAction={uploadAdminLockboxPhoto}
                  deleteAction={deleteAdminLockboxPhoto}
                  heading="Install photos"
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
