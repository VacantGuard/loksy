import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listAllPayments, listAllUsers } from "@/lib/db";
import { formatAdminDate } from "@/lib/admin-format";
import { formatMoney } from "@/lib/pricing";

export const metadata = {
  title: "Admin · Payments",
};

export default async function AdminPaymentsPage() {
  await requireAdmin();
  const [payments, users] = await Promise.all([
    listAllPayments(),
    listAllUsers(),
  ]);
  const owners = new Map(
    users.filter((u) => (u.role ?? "owner") === "owner").map((u) => [u.id, u]),
  );

  const succeeded = payments.filter((p) => p.status === "succeeded");
  const pending = payments.filter((p) => p.status === "pending");
  const collected = succeeded.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">Payments</h1>
      <p className="mt-2 text-sm text-slate">
        Checkout and fee ledger — sample mode until Stripe keys are connected.
      </p>

      <div className="mt-6 flex flex-wrap gap-4 text-sm text-steel">
        <p>
          Collected{" "}
          <span className="font-semibold text-ink">{formatMoney(collected)}</span>
        </p>
        <p>
          <span className="font-semibold text-ink">{pending.length}</span> pending
        </p>
        <p>
          <span className="font-semibold text-ink">{succeeded.length}</span>{" "}
          succeeded
        </p>
      </div>

      <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
        {payments.length === 0 ? (
          <li className="py-6 text-sm text-fog">No payments recorded yet.</li>
        ) : (
          payments.map((payment) => {
            const owner = owners.get(payment.ownerId);
            return (
              <li
                key={payment.id}
                className="flex flex-wrap items-start justify-between gap-3 py-5"
              >
                <div>
                  <p className="font-semibold text-ink">{payment.description}</p>
                  <p className="mt-1 text-sm text-slate">
                    {formatAdminDate(payment.createdAt)} · {payment.method}
                    {payment.externalId ? ` · ${payment.externalId}` : ""}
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
                      payment.ownerId
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-xl font-bold text-ink">
                    {formatMoney(payment.amount)}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                      payment.status === "succeeded"
                        ? "status-active"
                        : payment.status === "pending"
                          ? "status-ordered"
                          : "bg-mist text-steel"
                    }`}
                  >
                    {payment.status}
                  </span>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
