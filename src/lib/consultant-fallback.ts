import { computeBenchmarkGaps, benchmarkContextForAi } from "@/lib/benchmark-insights";
import { maturityLabel } from "@/lib/benchmark";
import { REGULATORY_SIGNALS } from "@/lib/monitoring";
import type { EnrichedFeedItem } from "@/lib/feeds";

export function buildOfflineConsultantInsights(
  feedItems: EnrichedFeedItem[]
): string {
  const gaps = computeBenchmarkGaps();
  const topGaps = gaps.slice(0, 4);
  const headlines = feedItems.slice(0, 5).map((i) => `• ${i.title} (${i.source})`);

  const internalWatch = REGULATORY_SIGNALS.filter((s) => s.severity !== "watch").map(
    (s) => `• [${s.severity}] ${s.title}`
  );

  const lines: string[] = [
    "CONSULTANT VIEW (offline — set OPENAI_API_KEY for full narrative)",
    "",
    "0) Internal watch-list (curated)",
    internalWatch.length ? internalWatch.join("\n") : "• No priority/critical internal items.",
    "",
    "1) External pulse (RSS)",
    headlines.length
      ? headlines.join("\n")
      : "• No headlines fetched yet — check network / RSS allowlist.",
    "",
    "2) Where the internal matrix says Renesas trails peers (validate with filings / ratings)",
  ];

  if (topGaps.length === 0) {
    lines.push("• None flagged in the current placeholder matrix.");
  } else {
    for (const g of topGaps) {
      const who = g.bestPeers.map((p) => p.name).join(", ");
      lines.push(
        `• ${g.dimensionLabel}: Renesas at "${maturityLabel(g.renesas)}" vs. leaders (${who}) at "${maturityLabel(g.bestPeers[0].maturity)}".`
      );
    }
  }

  lines.push(
    "",
    "3) Suggested moves (generic playbook)",
    "• Pick one gap dimension + one feed theme and pair them in a single 1-pager for Legal/Procurement/IR.",
    "• Timebox a 90-day workstream with a single DRI per workstream; avoid unfunded “awareness” tasks.",
    "• Re-benchmark after major peer CR or 10-K drops to keep the story externally credible.",
    "",
    "Context dump for hand-off:",
    benchmarkContextForAi(),
  );

  return lines.join("\n");
}
