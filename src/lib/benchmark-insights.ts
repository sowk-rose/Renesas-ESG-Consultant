import {
  BENCHMARK_COMPANIES,
  BENCHMARK_DIMENSION_LABELS,
  BENCHMARK_MATRIX,
  maturityLabel,
  type BenchmarkCompanyId,
  type BenchmarkDimension,
  type Maturity,
} from "@/lib/benchmark";

const RANK: Record<Maturity, number> = {
  none: 0,
  limited: 1,
  developing: 2,
  leading: 3,
  unknown: -1,
};

export interface BenchmarkGap {
  dimension: BenchmarkDimension;
  dimensionLabel: string;
  renesas: Maturity;
  bestPeers: { id: BenchmarkCompanyId; name: string; maturity: Maturity }[];
  gapScore: number;
}

export function computeBenchmarkGaps(): BenchmarkGap[] {
  const renesasId: BenchmarkCompanyId = "renesas";
  const peers = BENCHMARK_COMPANIES.filter((c) => c.id !== renesasId);
  const dimensions = Object.keys(BENCHMARK_MATRIX) as BenchmarkDimension[];

  const gaps: BenchmarkGap[] = [];

  for (const dim of dimensions) {
    const row = BENCHMARK_MATRIX[dim];
    const rLevel = row[renesasId];
    const rScore = RANK[rLevel];

    let maxPeer = -1;
    for (const p of peers) {
      maxPeer = Math.max(maxPeer, RANK[row[p.id]]);
    }

    if (maxPeer <= rScore) continue;

    const bestPeers = peers
      .filter((p) => RANK[row[p.id]] === maxPeer)
      .map((p) => ({
        id: p.id,
        name: p.shortName,
        maturity: row[p.id],
      }));

    gaps.push({
      dimension: dim,
      dimensionLabel: BENCHMARK_DIMENSION_LABELS[dim],
      renesas: rLevel,
      bestPeers,
      gapScore: maxPeer - rScore,
    });
  }

  gaps.sort((a, b) => b.gapScore - a.gapScore || a.dimensionLabel.localeCompare(b.dimensionLabel));
  return gaps;
}

export function benchmarkContextForAi(): string {
  const gaps = computeBenchmarkGaps();
  const lines = [
    "Peer benchmark (Renesas vs TI, ST, NXP, onsemi, Microchip, Infineon, ADI) — maturity labels are internal placeholders:",
  ];
  for (const g of gaps) {
    const leaders = g.bestPeers.map((p) => `${p.name}=${maturityLabel(p.maturity)}`).join(", ");
    lines.push(
      `- ${g.dimensionLabel}: Renesas=${maturityLabel(g.renesas)}; peer leaders: ${leaders}`
    );
  }
  if (gaps.length === 0) {
    lines.push("- No structural gap flagged vs. peer max in the current matrix (verify with real data).");
  }
  return lines.join("\n");
}
