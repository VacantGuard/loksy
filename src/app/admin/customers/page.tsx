import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  getOwnerMembership,
  listAllLockboxes,
  listAllOrders,
  listAllPayments,
  listAllUsers,
  listInstallRequests,
  listSupportRequests,
  tallyMemberships,
} from "@/lib/db";
import { formatAdminDate } from "@/lib/admin-format";
import { formatMoney } from "@/lib/pricing";

export const metadata = {
  title: "Admin · Customers",
};

export default async function AdminCustomersPage() {
  await requireAdmin();
  const [users, boxes, orders, payments, memberships] = await Promise.all([
    listAllUsers(),
    listAllLockboxes(),
    listAllOrders(),
    listAllPayments(),
    tallyMemberships(),
  ]);

  const owners = users
    .filter((u) => (u.role ?? "owner") === "owner")
    .sort((a, b) => a.name.localeCompare(b.name));

  const rows = await Promise.all(
    owners.map(async (owner) => {
      const ownerBoxes = boxes.filter((b) => b.ownerId === owner.id);
      const ownerOrders = orders.filter((o) => o.ownerId === owner.id);
      const ownerPayments = payments.filter((p) => p.ownerId === owner.id);
      const [installs, support, membership] = await Promise.all([
        listInstallRequests(owner.id),
        listSupportRequests(owner.id),
        getOwnerMembership(owner.id),
      ]);
      const collected = ownerPayments
        .filter((p) => p.status === "succeeded")
        .reduce((sum, p) => sum + p.amount, 0);

      return {
        owner,
        membership,
        boxCount: ownerBoxes.length,
        openOrders: ownerOrders.filter((o) => o.status === "open").length,
        queuedInstalls: installs.filter((i) => i.status === "scheduled").length,
        openSupport: support.filter((s) => s.status !== "resolved").length,
        collected,
      };
    }),
  );

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">Customers</h1>
      <p className="mt-2 text-sm text-slate">
        Owner accounts and their activity across the Loksy business.
      </p>

      <div className="mt-6 flex flex-wrap gap-4 text-sm text-steel">
        <p>
          <span className="font-semibold text-ink">{memberships.active}</span>{" "}
          active membership
          {memberships.active === 1 ? "" : "s"}
          {memberships.cancelAtPeriodEnd > 0
            ? ` (${memberships.cancelAtPeriodEnd} ending)`
            : ""}
        </p>
        <p>
          <span className="font-semibold text-ink">{memberships.inactive}</span>{" "}
          inactive
        </p>
        <p>
          <span className="font-semibold text-ink">{memberships.totalOwners}</span>{" "}
          owners total
        </p>
      </div>

      <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
        {rows.map((row) => (
          <li key={row.owner.id} className="py-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">{row.owner.name}</p>
                  <span
                    className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                      row.membership.active
                        ? "status-active"
                        : "bg-mist text-steel"
                    }`}
                  >
                    {row.membership.active
                      ? row.membership.cancelAtPeriodEnd
                        ? "Membership ending"
                        : "Membership active"
                      : "No membership"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate">{row.owner.email}</p>
                <p className="mt-1 text-sm text-fog">
                  Joined {formatAdminDate(row.owner.createdAt)}
                </p>
                <p className="mt-3 text-sm text-steel">
                  {row.boxCount} lockbox{row.boxCount === 1 ? "" : "es"} ·{" "}
                  {row.openOrders} open order{row.openOrders === 1 ? "" : "s"} ·{" "}
                  {row.queuedInstalls} install
                  {row.queuedInstalls === 1 ? "" : "s"} queued ·{" "}
                  {row.openSupport} support open
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wide text-fog">
                  Collected
                </p>
                <p className="font-display mt-1 text-xl font-bold text-ink">
                  {formatMoney(row.collected)}
                </p>
                <Link
                  href="/admin/orders"
                  className="mt-3 inline-block text-sm text-lake hover:underline"
                >
                  View orders
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
