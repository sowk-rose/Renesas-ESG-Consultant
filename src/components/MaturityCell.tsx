import type { Maturity } from "@/lib/benchmark";
import { maturityLabel } from "@/lib/benchmark";

const tone: Record<Maturity, string> = {
  none: "bg-ink-100 text-ink-600",
  limited: "bg-orange-50 text-orange-900",
  developing: "bg-amber-50 text-amber-900",
  leading: "bg-emerald-50 text-emerald-900",
  unknown: "bg-ink-50 text-ink-500",
};

export function MaturityCell({ value }: { value: Maturity }) {
  return (
    <span
      className={`inline-flex rounded px-2 py-1 text-xs font-medium ${tone[value]}`}
      title={maturityLabel(value)}
    >
      {maturityLabel(value)}
    </span>
  );
}
