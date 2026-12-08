export function formatAdminDate(iso: string) {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  if (dateOnly) {
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m || !d) return iso;
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Default when no clock window is collected from the owner. */
export const FLEXIBLE_INSTALL_WINDOW = "flexible";

export const INSTALL_WINDOW_LABELS: Record<string, string> = {
  flexible: "Time confirmed by Loksy",
  morning: "Morning (legacy)",
  afternoon: "Afternoon (legacy)",
  evening: "Evening (legacy)",
};
