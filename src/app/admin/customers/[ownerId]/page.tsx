import Link from "next/link";
import { notFound } from "next/navigation";
import { releaseAdminRelocationRedemption } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import {
  findUserById,
  getLockboxRelocationStatus,
  getOwnerMembership,
  listAllLockboxes,
  listAllOrders,
  listAllPayments,
  listInstallRequests,
  listSupportRequests,
} from "@/lib/db";
import {
  formatAdminDate,
  INSTALL_WINDOW_LABELS,
} from "@/lib/admin-format";
import { formatMoney } from "@/lib/pricing";

export const metadata = {
  title: "Admin · Customer",
};

export const instant = false;

export default async function AdminCustomerProfilePage({
  params,
}: {
  params: Promise<{ ownerId: string }>;
}) {
  await requireAdmin();
  const { ownerId } = await params;
  const owner = await findUserById(ownerId);
  if (!owner || (owner.role ?? "owner") !== "owner") {
    notFound();
  }

  const [membership, boxes, orders, payments, installs, support] =
    await Promise.all([
      getOwnerMembership(owner.id),
      listAllLockboxes(),
      listAllOrders(),
      listAllPayments(),
      listInstallRequests(owner.id),
      listSupportRequests(owner.id),
    ]);

  const ownerBoxes = boxes.filter((b) => b.ownerId === owner.id);
  const relocationByBox = Object.fromEntries(
    await Promise.all(
      ownerBoxes.map(async (box) => [
        box.id,
        await getLockboxRelocationStatus(owner.id, box.id),
      ]),
    ),
  ) as Record<
    string,
    Awaited<ReturnType<typeof getLockboxRelocationStatus>>
  >;
  const ownerOrders = orders.filter((o) => o.ownerId === owner.id);
  const ownerPayments = payments.filter((p) => p.ownerId === owner.id);
  const collected = ownerPayments
    .filter((p) => p.status === "succeeded")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-sm">
        <Link
          href="/admin/customers"
          className="font-medium text-lake hover:text-lake-deep hover:underline"
        >
          ← Customers
        </Link>
      </p>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            {owner.name}
          </h1>
          <p className="mt-2 text-sm text-slate">{owner.email}</p>
          <p className="mt-1 text-sm text-fog">
            Joined {formatAdminDate(owner.createdAt)}
          </p>
        </div>
        <div className="text-right">
          <span
            className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
              membership.active ? "status-active" : "bg-mist text-steel"
            }`}
          >
            {membership.active
              ? membership.cancelAtPeriodEnd
                ? "Membership ending"
                : "Membership active"
              : "No membership"}
          </span>
          <p className="mt-2 text-sm text-steel">
            {membership.planName} · {formatMoney(membership.planAmount)}/mo ·{" "}
            {membership.activeBoxCount}/{membership.maxActiveBoxes} boxes
          </p>
          <p className="font-display mt-3 text-2xl font-bold text-ink">
            {formatMoney(collected)}
          </p>
          <p className="text-xs font-semibold uppercase tracking-wide text-fog">
            Collected
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link
          href={
            membership.active
              ? "/admin/customers?filter=active"
              : "/admin/customers?filter=inactive"
          }
          className="rounded-md border border-steel/15 px-3 py-1.5 text-steel hover:bg-loksy-white"
        >
          {membership.active ? "Active members" : "Inactive members"}
        </Link>
        <Link
          href="/admin/orders"
          className="rounded-md border border-steel/15 px-3 py-1.5 text-steel hover:bg-loksy-white"
        >
          All orders
        </Link>
        <Link
          href="/admin/payments"
          className="rounded-md border border-steel/15 px-3 py-1.5 text-steel hover:bg-loksy-white"
        >
          All payments
        </Link>
      </div>

      <section className="mt-12">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Lockboxes</h2>
          <Link
            href="/admin/lockboxes"
            className="text-sm text-lake hover:underline"
          >
            Fleet
          </Link>
        </div>
        {ownerBoxes.length === 0 ? (
          <p className="mt-4 text-sm text-fog">No lockboxes yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {ownerBoxes.map((box) => {
              const relocation = relocationByBox[box.id];
              return (
                <li
                  key={box.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm"
                >
                  <Link
                    href={`/admin/lockboxes#${box.id}`}
                    className="min-w-0 flex-1 transition hover:bg-loksy-white/80"
                  >
                    <p className="font-medium text-ink">{box.label}</p>
                    <p className="mt-0.5 text-fog">
                      {box.addressLine1}, {box.city}
                    </p>
                    <p className="mt-1 text-steel">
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
                      <p className="mt-0.5 text-fog">
                        {box.keyHolders.length} virtual key
                        {box.keyHolders.length === 1 ? "" : "s"} ·{" "}
                        {box.keyHolders
                          .map((h) => `${h.name} ${h.code}`)
                          .join(" · ")}
                      </p>
                    ) : null}
                    <p className="mt-1 capitalize text-steel">{box.status}</p>
                    {relocation && !relocation.complimentaryAvailable ? (
                      <p className="mt-1 text-xs text-fog">
                        Relocation claimed for {relocation.periodKey}
                        {relocation.pendingAmendable
                          ? " · pending setup (amendable)"
                          : ""}
                      </p>
                    ) : null}
                  </Link>
                  {relocation && !relocation.complimentaryAvailable ? (
                    <form action={releaseAdminRelocationRedemption}>
                      <input type="hidden" name="ownerId" value={owner.id} />
                      <input type="hidden" name="lockboxId" value={box.id} />
                      <button
                        type="submit"
                        className="rounded-md border border-steel/15 px-3 py-1.5 text-xs font-semibold text-steel hover:bg-loksy-white"
                      >
                        Release relocate claim
                      </button>
                    </form>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Orders</h2>
          <Link href="/admin/orders" className="text-sm text-lake hover:underline">
            View all
          </Link>
        </div>
        {ownerOrders.length === 0 ? (
          <p className="mt-4 text-sm text-fog">No orders yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {ownerOrders.map((order) => (
              <li
                key={order.id}
                className="flex justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">{order.description}</p>
                  <p className="mt-0.5 text-fog">
                    {order.kind} · {formatAdminDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-ink">
                    {formatMoney(order.amount)}
                  </p>
                  <p className="mt-0.5 capitalize text-fog">{order.status}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Payments</h2>
          <Link
            href="/admin/payments"
            className="text-sm text-lake hover:underline"
          >
            View all
          </Link>
        </div>
        {ownerPayments.length === 0 ? (
          <p className="mt-4 text-sm text-fog">No payments yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {ownerPayments.map((payment) => (
              <li
                key={payment.id}
                className="flex justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">{payment.description}</p>
                  <p className="mt-0.5 text-fog">
                    {payment.method} · {formatAdminDate(payment.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-ink">
                    {formatMoney(payment.amount)}
                  </p>
                  <p className="mt-0.5 capitalize text-fog">{payment.status}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Installs</h2>
          <Link
            href="/admin/installs"
            className="text-sm text-lake hover:underline"
          >
            Queue
          </Link>
        </div>
        {installs.length === 0 ? (
          <p className="mt-4 text-sm text-fog">No install requests.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {installs.map((job) => (
              <li key={job.id} className="py-3 text-sm">
                <p className="font-medium text-ink">{job.addressLine1}</p>
                <p className="mt-0.5 text-fog">
                  {formatAdminDate(job.preferredDate)} ·{" "}
                  {INSTALL_WINDOW_LABELS[job.preferredWindow] ||
                    job.preferredWindow}{" "}
                  · <span className="capitalize">{job.status}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Support</h2>
          <Link
            href="/admin/support"
            className="text-sm text-lake hover:underline"
          >
            All tickets
          </Link>
        </div>
        {support.length === 0 ? (
          <p className="mt-4 text-sm text-fog">No support tickets.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {support.map((ticket) => (
              <li key={ticket.id} className="py-3 text-sm">
                <Link
                  href={`/admin/support/${ticket.id}`}
                  className="font-medium text-ink hover:text-lake"
                >
                  {ticket.subject}
                </Link>
                <p className="mt-0.5 text-fog">
                  {formatAdminDate(ticket.updatedAt)} ·{" "}
                  <span className="capitalize">{ticket.status.replace("_", " ")}</span>
                  {" · "}
                  {ticket.messages.length} message
                  {ticket.messages.length === 1 ? "" : "s"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
