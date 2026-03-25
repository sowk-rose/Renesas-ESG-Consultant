import {
  BENCHMARK_COMPANIES,
  BENCHMARK_DIMENSION_LABELS,
  BENCHMARK_MATRIX,
  type BenchmarkDimension,
} from "@/lib/benchmark";
import { MaturityCell } from "@/components/MaturityCell";

const DIMENSIONS: BenchmarkDimension[] = [
  "tcfd",
  "cdp",
  "sbti",
  "csrd_scope",
  "human_rights_program",
  "supply_chain_due_diligence",
];

export default function BenchmarkPage() {
  const peers = BENCHMARK_COMPANIES.filter((c) => !c.isFocus);
  const renesas = BENCHMARK_COMPANIES.find((c) => c.isFocus)!;

  return (
    <div className="mx-auto max-w-[90rem] space-y-8">
      <header>
        <h2 className="text-2xl font-semibold text-ink-900">Peer ESG benchmark</h2>
        <p className="mt-2 text-ink-600 max-w-3xl text-balance">
          Side-by-side view of Renesas versus major semiconductor peers: Texas Instruments,
          STMicroelectronics, NXP, onsemi, Microchip, Infineon, and ADI. Maturity scores
          in <code className="text-xs bg-ink-100 px-1 rounded">src/lib/benchmark.ts</code>{" "}
          are illustrative placeholders — replace with verified reporting and ratings.
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-ink-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink-200 bg-ink-50">
              <th className="sticky left-0 z-10 bg-ink-50 px-4 py-3 font-semibold text-ink-800 whitespace-nowrap">
                Dimension
              </th>
              <th className="px-3 py-3 font-semibold text-accent whitespace-nowrap bg-ink-50">
                {renesas.shortName}
              </th>
              {peers.map((c) => (
                <th
                  key={c.id}
                  className="px-3 py-3 font-semibold text-ink-700 whitespace-nowrap"
                >
                  {c.shortName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {DIMENSIONS.map((dim) => (
              <tr key={dim} className="hover:bg-ink-50/50">
                <td className="sticky left-0 z-10 bg-white px-4 py-3 font-medium text-ink-900 border-r border-ink-100 max-w-xs">
                  {BENCHMARK_DIMENSION_LABELS[dim]}
                </td>
                <td className="px-3 py-3 bg-accent/5">
                  <MaturityCell value={BENCHMARK_MATRIX[dim][renesas.id]} />
                </td>
                {peers.map((c) => (
                  <td key={c.id} className="px-3 py-3">
                    <MaturityCell value={BENCHMARK_MATRIX[dim][c.id]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-ink-900">How to use this with executives</h3>
          <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-ink-700">
            <li>
              Pick 2–3 dimensions where gap vs. peers is largest and tie each to a
              single owner (e.g., Procurement for supply-chain due diligence).
            </li>
            <li>
              Pair the table with one risk narrative: why the gap matters in the next
              12–24 months under current regulation and investor expectations.
            </li>
            <li>
              Refresh data on a fixed cadence (e.g., after peer CR/10-K drops) so the
              story stays credible.
            </li>
          </ul>
        </div>
        <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-ink-900">Peer set</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-700">
            {BENCHMARK_COMPANIES.map((c) => (
              <li key={c.id}>
                <span className={c.isFocus ? "font-semibold text-accent" : ""}>
                  {c.name}
                </span>
                <span className="text-ink-500"> — {c.hq}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
