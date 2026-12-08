import { requireAdmin } from "@/lib/auth";
import { listIntegrationStatuses } from "@/lib/integrations/config";
import { sendTestEmail, sendTestSms } from "@/app/actions/integrations";

export const metadata = {
  title: "Admin · Integrations",
};

/** Test-result query flags are URL-specific — allow blocking navigations. */
export const instant = false;

export default async function AdminIntegrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; sms?: string }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams
  const statuses = listIntegrationStatuses();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Integrations</h1>
      <p className="mt-2 text-sm text-slate">
        Connect API keys via host secrets (Grok Build / deploy env). Values never
        appear here — only whether each provider is configured in this
        environment. Local preview stays sample until keys are in the process
        env; the published app picks up bound secrets after publish.
      </p>

      {params.email === "sent" || params.email === "sample" ? (
        <p className="mt-4 rounded-md border border-ok/20 bg-ok/10 px-3 py-2 text-sm text-ok">
          {params.email === "sample"
            ? "Sample email logged (Resend not connected)."
            : "Test email sent."}
        </p>
      ) : null}
      {params.email === "error" ? (
        <p className="mt-4 text-sm text-danger">Test email failed — check Resend key/logs.</p>
      ) : null}
      {params.sms === "sent" || params.sms === "sample" ? (
        <p className="mt-4 rounded-md border border-ok/20 bg-ok/10 px-3 py-2 text-sm text-ok">
          {params.sms === "sample"
            ? "Sample SMS logged (Twilio not connected)."
            : "Test SMS sent."}
        </p>
      ) : null}
      {params.sms === "error" ? (
        <p className="mt-4 text-sm text-danger">Test SMS failed — check Twilio keys/logs.</p>
      ) : null}

      <ul className="mt-8 divide-y divide-steel/10 border-y border-steel/10">
        {statuses.map((item) => (
          <li key={item.id} className="py-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">
                  {item.label}{" "}
                  <span className="font-medium text-fog">· {item.provider}</span>
                </p>
                <p className="mt-1 text-sm text-slate">{item.note}</p>
                {!item.configured && item.missing.length > 0 ? (
                  <p className="mt-2 text-xs text-fog">
                    Missing: {item.missing.join(", ")}
                  </p>
                ) : null}
              </div>
              <span
                className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                  item.configured ? "status-active" : "bg-mist text-steel"
                }`}
              >
                {item.configured ? "Connected" : "Not connected"}
              </span>
            </div>

            {item.id === "email" ? (
              <form action={sendTestEmail} className="mt-4">
                <input type="hidden" name="to" value={admin.email} />
                <button
                  type="submit"
                  className="rounded-md border border-steel/15 px-3 py-2 text-sm text-steel hover:bg-white"
                >
                  Send test email to {admin.email}
                </button>
              </form>
            ) : null}

            {item.id === "sms" ? (
              <form action={sendTestSms} className="mt-4 flex flex-wrap items-end gap-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-fog">
                    Test phone (E.164)
                  </span>
                  <input
                    className="input-field"
                    name="to"
                    placeholder="+13125550100"
                    required
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-md border border-steel/15 px-3 py-2 text-sm text-steel hover:bg-white"
                >
                  Send test SMS
                </button>
              </form>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="mt-8 border border-dashed border-steel/20 px-5 py-5 text-sm text-slate">
        <p className="font-semibold text-ink">How to connect</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>
            Bind secrets in Grok Build (or set them in the host env). Email needs{" "}
            <code>RESEND_API_KEY</code>; optional <code>EMAIL_FROM</code>.
          </li>
          <li>Publish / redeploy so the live app receives those values.</li>
          <li>This page flips to Connected when the required vars are present here.</li>
        </ol>
        <p className="mt-3 text-fog">
          Without keys in this process, Loksy runs in sample mode (logs only —
          no real sends/charges). Bound secrets do not reach the local preview VM.
        </p>
      </div>
    </div>
  );
}
