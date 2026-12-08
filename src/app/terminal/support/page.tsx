import { requireOwner } from "@/lib/auth";
import { listLockboxes, listSupportRequests } from "@/lib/db";
import { SupportForm } from "./support-form";

export const metadata = {
  title: "Support",
};

export const instant = false;

export default async function SupportPage() {
  const owner = await requireOwner();
  const [boxes, requests] = await Promise.all([
    listLockboxes(owner.id),
    listSupportRequests(owner.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Support</h1>
      <p className="mt-2 text-sm text-slate">
        Request service on a lockbox — code issues, remounts, replacements.
        Submissions go straight to Loksy ops in the admin terminal.
      </p>

      <div className="mt-8">
        <SupportForm
          boxes={boxes.map((b) => ({
            id: b.id,
            label: `${b.label} — ${b.addressLine1}`,
          }))}
        />
      </div>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-ink">Your requests</h2>
        {requests.length === 0 ? (
          <p className="mt-3 text-sm text-fog">No support requests yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-steel/10 border-y border-steel/10">
            {requests.map((req) => (
              <li key={req.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-ink">{req.subject}</p>
                  <span className="text-xs font-semibold uppercase tracking-wide text-lake">
                    {req.status.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate">{req.message}</p>
                <p className="mt-2 text-xs text-fog">
                  {new Date(req.createdAt).toLocaleString("en-US", {
                    timeZone: "America/Chicago",
                  })}{" "}
                  CT
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
