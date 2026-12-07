import type { LockboxStatus } from "@/lib/types";

const LABELS: Record<LockboxStatus, string> = {
  ordered: "Ordered",
  installed: "Installed",
  active: "Active",
};

export function StatusBadge({ status }: { status: LockboxStatus }) {
  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold tracking-wide uppercase status-${status}`}
    >
      {LABELS[status]}
    </span>
  );
}
