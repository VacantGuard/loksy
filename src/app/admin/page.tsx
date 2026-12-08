import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  listAllInstallRequests,
  listAllLockboxes,
  listAllOrders,
  listAllPayments,
  listAllSupportRequests,
  listAllUsers,
  tallyMemberships,
} from "@/lib/db";
import { formatAdminDate } from "@/lib/admin-format";
import { formatMoney } from "@/lib/pricing";

export const metadata = {
  title: "Admin · Overview",
};

export default async function AdminOverviewPage() {
  await requireAdmin();
  const [orders, payments, installs, boxes, support, users, memberships] =
    await Promise.all([
      listAllOrders(),
      listAllPayments(),
      listAllInstallRequests(),
      listAllLockboxes(),
      listAllSupportRequests(),
      listAllUsers(),
      tallyMemberships(),
    ]);

  const owners = users.filter((u) => (u.role ?? "owner") === "owner");
  const openOrders = orders.filter((o) => o.status === "open");
  const queuedInstalls = installs.filter((i) => i.status === "scheduled");
  const openSupport = support.filter((s) => s.status !== "resolved");
  const succeeded = payments.filter((p) => p.status === "succeeded");
  const revenue = succeeded.reduce((sum, p) => sum + p.amount, 0);
  const pendingPay = payments.filter((p) => p.status === "pending");

  const ownerName = new Map(owners.map((o) => [o.id, o.name]));

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-bold text-ink">Business overview</h1>
      <p className="mt-2 text-sm text-slate">
        Ops snapshot across orders, payments, installs, fleet, and support.
      </p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Open orders", value: String(openOrders.length) },
          { label: "Collected", value: formatMoney(revenue) },
          { label: "Installs queued", value: String(queuedInstalls.length) },
          {
            label: "Active memberships",
            value: String(memberships.active),
          },
        ].map((stat) => (
          <div key={stat.label} className="border border-steel/10 bg-loksy-white px-4 py-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-fog">
              {stat.label}
            </dt>
            <dd className="font-display mt-2 text-2xl font-bold text-ink">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap gap-4 text-sm text-steel">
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
          inactive membership
          {memberships.inactive === 1 ? "" : "s"}
        </p>
        <p>
          <span className="font-semibold text-ink">{memberships.totalOwners}</span>{" "}
          owners
        </p>
        <p>
          <span className="font-semibold text-ink">{boxes.length}</span> lockboxes
        </p>
        <p>
          <span className="font-semibold text-ink">{pendingPay.length}</span> payments
          pending
        </p>
        <p>
          <span className="font-semibold text-ink">{openSupport.length}</span> open support
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm text-lake hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {orders.slice(0, 5).map((order) => (
              <li key={order.id} className="flex justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">{order.description}</p>
                  <p className="mt-0.5 text-fog">
                    {ownerName.get(order.ownerId) || "Owner"} ·{" "}
                    {formatAdminDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-ink">{formatMoney(order.amount)}</p>
                  <p className="mt-0.5 capitalize text-fog">{order.status}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">Recent payments</h2>
            <Link href="/admin/payments" className="text-sm text-lake hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {payments.slice(0, 5).map((payment) => (
              <li key={payment.id} className="flex justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">{payment.description}</p>
                  <p className="mt-0.5 text-fog">
                    {ownerName.get(payment.ownerId) || "Owner"} · {payment.method}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-ink">{formatMoney(payment.amount)}</p>
                  <p className="mt-0.5 capitalize text-fog">{payment.status}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-12">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Install queue</h2>
          <Link href="/admin/installs" className="text-sm text-lake hover:underline">
            Manage installs
          </Link>
        </div>
        {queuedInstalls.length === 0 ? (
          <p className="mt-4 text-sm text-fog">No installs queued.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {queuedInstalls.slice(0, 4).map((job) => (
              <li key={job.id} className="py-3 text-sm">
                <p className="font-medium text-ink">{job.addressLine1}</p>
                <p className="mt-0.5 text-fog">
                  {formatAdminDate(job.preferredDate)} ·{" "}
                  {ownerName.get(job.ownerId) || "Owner"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
