import type { SupportMessage } from "@/lib/types";

function formatStamp(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function SupportThread({
  messages,
  viewerRole,
}: {
  messages: SupportMessage[];
  viewerRole: "owner" | "admin";
}) {
  if (messages.length === 0) {
    return <p className="text-sm text-fog">No messages yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {messages.map((msg) => {
        const mine = msg.authorRole === viewerRole;
        const label = msg.authorRole === "admin" ? "Loksy" : "You";
        const otherLabel = msg.authorRole === "admin" ? "Loksy" : "Owner";
        return (
          <li
            key={msg.id}
            className={`flex ${mine ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                mine
                  ? "bg-lake text-white"
                  : "border border-steel/15 bg-loksy-white text-ink"
              }`}
            >
              <p
                className={`text-[0.65rem] font-semibold uppercase tracking-wide ${
                  mine ? "text-white/70" : "text-fog"
                }`}
              >
                {mine ? label : otherLabel}
              </p>
              <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                {msg.body}
              </p>
              <p
                className={`mt-1.5 text-[0.65rem] ${
                  mine ? "text-white/55" : "text-fog"
                }`}
              >
                {formatStamp(msg.createdAt)} CT
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
