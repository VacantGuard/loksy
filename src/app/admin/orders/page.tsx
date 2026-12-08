import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listAllOrders, listAllUsers } from "@/lib/db";
import { formatAdminDate } from "@/lib/admin-format";
import { formatMoney } from "@/lib/pricing";

export const metadata = {
  title: "Admin · Orders",
};

export default async function AdminOrdersPage() {
  await requireAdmin();
  const [orders, users] = await Promise.all([listAllOrders(), listAllUsers()]);
  const owners = new Map(
    users.filter((u) => (u.role ?? "owner") === "owner").map((u) => [u.id, u]),
  );

  const open = orders.filter((o) => o.status === "open");
  const closed = orders.filter((o) => o.status !== "open");

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">Orders</h1>
      <p className="mt-2 text-sm text-slate">
        Install fees and subscription line items across the business.
      </p>

      <div className="mt-6 flex flex-wrap gap-4 text-sm text-steel">
        <p>
          <span className="font-semibold text-ink">{open.length}</span> open
        </p>
        <p>
          <span className="font-semibold text-ink">{closed.length}</span> closed
        </p>
        <p>
          Pipeline{" "}
          <span className="font-semibold text-ink">
            {formatMoney(open.reduce((sum, o) => sum + o.amount, 0))}
          </span>
        </p>
      </div>

      <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
        {orders.length === 0 ? (
          <li className="py-6 text-sm text-fog">No orders yet.</li>
        ) : (
          orders.map((order) => {
            const owner = owners.get(order.ownerId);
            return (
              <li key={order.id} className="py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{order.description}</p>
                    <p className="mt-1 text-sm capitalize text-slate">
                      {order.kind} · {formatAdminDate(order.createdAt)}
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
                        order.ownerId
                      )}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={`/admin/customers/${order.ownerId}`}
                        className="rounded-md border border-steel/15 px-3 py-1.5 text-sm text-steel hover:bg-white"
                      >
                        Customer
                      </Link>
                      {order.lockboxId ? (
                        <Link
                          href={`/admin/lockboxes#${order.lockboxId}`}
                          className="rounded-md border border-steel/15 px-3 py-1.5 text-sm text-steel hover:bg-white"
                        >
                          Lockbox
                        </Link>
                      ) : null}
                      <Link
                        href="/admin/payments"
                        className="rounded-md border border-steel/15 px-3 py-1.5 text-sm text-steel hover:bg-white"
                      >
                        Payments
                      </Link>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-xl font-bold text-ink">
                      {formatMoney(order.amount)}
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                        order.status === "fulfilled"
                          ? "status-active"
                          : order.status === "open"
                            ? "status-ordered"
                            : "bg-mist text-steel"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
