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

export const instant = false;

type Filter = "all" | "active" | "inactive";

function parseFilter(raw: string | undefined): Filter {
  if (raw === "active" || raw === "inactive") return raw;
  return "all";
}

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const filter = parseFilter(params.filter);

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

  const visible = rows.filter((row) => {
    if (filter === "active") return row.membership.active;
    if (filter === "inactive") return !row.membership.active;
    return true;
  });

  const tabs: { id: Filter; label: string; count: number; href: string }[] = [
    {
      id: "all",
      label: "All",
      count: memberships.totalOwners,
      href: "/admin/customers",
    },
    {
      id: "active",
      label: "Active",
      count: memberships.active,
      href: "/admin/customers?filter=active",
    },
    {
      id: "inactive",
      label: "Inactive",
      count: memberships.inactive,
      href: "/admin/customers?filter=inactive",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">Customers</h1>
      <p className="mt-2 text-sm text-slate">
        Owner accounts and their activity across the Loksy business.
      </p>

      <nav
        className="mt-6 flex flex-wrap gap-2"
        aria-label="Membership filter"
      >
        {tabs.map((tab) => {
          const selected = filter === tab.id;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={selected ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                selected
                  ? "bg-steel text-white"
                  : "border border-steel/15 text-steel hover:bg-loksy-white"
              }`}
            >
              {tab.label}{" "}
              <span className={selected ? "text-brass-soft" : "text-fog"}>
                ({tab.count})
              </span>
            </Link>
          );
        })}
      </nav>

      {memberships.cancelAtPeriodEnd > 0 ? (
        <p className="mt-3 text-sm text-steel">
          <span className="font-semibold text-ink">
            {memberships.cancelAtPeriodEnd}
          </span>{" "}
          active membership
          {memberships.cancelAtPeriodEnd === 1 ? "" : "s"} ending at period close
        </p>
      ) : null}

      <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
        {visible.length === 0 ? (
          <li className="py-6 text-sm text-fog">
            No customers in this view.
          </li>
        ) : (
          visible.map((row) => (
            <li key={row.owner.id}>
              <Link
                href={`/admin/customers/${row.owner.id}`}
                className="flex flex-wrap items-start justify-between gap-3 py-5 transition hover:bg-loksy-white/80"
              >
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
                    {row.membership.planName} ·{" "}
                    {formatMoney(row.membership.planAmount)}/mo ·{" "}
                    {row.membership.activeBoxCount}/
                    {row.membership.maxActiveBoxes} boxes · {row.boxCount}{" "}
                    lockbox
                    {row.boxCount === 1 ? "" : "es"} · {row.openOrders} open
                    order
                    {row.openOrders === 1 ? "" : "s"} · {row.queuedInstalls}{" "}
                    install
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
                  <p className="mt-3 text-sm font-medium text-lake">
                    Open profile →
                  </p>
                </div>
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
