import { requireAdmin } from "@/lib/auth";
import { listAllUsers, listLockboxes } from "@/lib/db";
import { StatusBadge } from "@/components/status-badge";

export const metadata = {
  title: "Admin · Lockboxes",
};

export default async function AdminLockboxesPage() {
  await requireAdmin();
  const users = await listAllUsers();
  const owners = users.filter((u) => (u.role ?? "owner") === "owner");

  const rows = [];
  for (const owner of owners) {
    const boxes = await listLockboxes(owner.id);
    for (const box of boxes) {
      rows.push({ box, owner });
    }
  }

  rows.sort((a, b) => b.box.updatedAt.localeCompare(a.box.updatedAt));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">All lockboxes</h1>
      <p className="mt-2 text-sm text-slate">
        Fleet view across every owner account.
      </p>

      {rows.length === 0 ? (
        <p className="mt-8 text-sm text-fog">No lockboxes yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
          {rows.map(({ box, owner }) => (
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
                    Owner: {owner.name} · {owner.email}
                  </p>
                  {box.installDate ? (
                    <p className="mt-1 text-sm text-steel">
                      Install date: {box.installDate}
                    </p>
                  ) : null}
                </div>
                <StatusBadge status={box.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
