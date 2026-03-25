import type { SignalSeverity } from "@/lib/monitoring";

export function SeverityBadge({ severity }: { severity: SignalSeverity }) {
  const styles: Record<SignalSeverity, string> = {
    watch: "bg-ink-100 text-ink-700 ring-ink-200",
    priority: "bg-amber-50 text-amber-900 ring-amber-200",
    critical: "bg-red-50 text-red-900 ring-red-200",
  };
  const labels: Record<SignalSeverity, string> = {
    watch: "Watch",
    priority: "Priority",
    critical: "Critical",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[severity]}`}
    >
      {labels[severity]}
    </span>
  );
}
