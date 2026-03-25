import Link from "next/link";
import { REGULATORY_SIGNALS } from "@/lib/monitoring";
import { SeverityBadge } from "@/components/SeverityBadge";

export default function HomePage() {
  const critical = REGULATORY_SIGNALS.filter((s) => s.severity === "critical");
  const priority = REGULATORY_SIGNALS.filter((s) => s.severity === "priority");

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="space-y-3">
        <p className="text-sm font-medium text-accent">Executive brief · Q1 horizon</p>
        <h2 className="text-3xl font-semibold tracking-tight text-ink-900 text-balance">
          Turn ESG complexity into decision-ready signals and early actions
        </h2>
        <p className="text-ink-600 max-w-2xl text-balance">
          This view summarizes what the sustainability team is watching, why it matters
          for Renesas, and which functions should be engaged before issues formalize
          externally.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-ink-500">Critical now</p>
          <p className="mt-2 text-3xl font-semibold text-ink-900">{critical.length}</p>
          <p className="mt-1 text-sm text-ink-600">Escalate to leadership this cycle</p>
        </div>
        <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-ink-500">Priority</p>
          <p className="mt-2 text-3xl font-semibold text-ink-900">{priority.length}</p>
          <p className="mt-1 text-sm text-ink-600">Define owners & timelines</p>
        </div>
        <div className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-ink-500">Cross-functional</p>
          <p className="mt-2 text-3xl font-semibold text-ink-900">4</p>
          <p className="mt-1 text-sm text-ink-600">
            HR, Procurement, Legal, Investor Relations
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-ink-100 px-5 py-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-ink-900">Top signals</h3>
          <Link
            href="/monitoring"
            className="text-sm font-medium text-accent hover:text-accent-muted"
          >
            View all →
          </Link>
        </div>
        <ul className="divide-y divide-ink-100">
          {REGULATORY_SIGNALS.map((s) => (
            <li key={s.id} className="px-5 py-4 hover:bg-ink-50/60 transition-colors">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={s.severity} />
                <span className="text-xs text-ink-500">{s.region}</span>
                <span className="text-xs text-ink-400">·</span>
                <span className="text-xs text-ink-500">{s.theme}</span>
              </div>
              <p className="mt-2 font-medium text-ink-900">{s.title}</p>
              <p className="mt-1 text-sm text-ink-600 text-balance">{s.summary}</p>
              <p className="mt-2 text-xs text-ink-500">Updated {s.updated}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-dashed border-ink-300 bg-white/60 p-6">
        <h3 className="font-semibold text-ink-900">Suggested board / EXCOM talking points</h3>
        <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-ink-700">
          <li>
            We are tracking converging supply-chain due diligence rules and aligning
            Procurement and Legal on a single escalation path.
          </li>
          <li>
            Peer semiconductor leaders are strengthening CSRD / value-chain narratives;
            our benchmark view highlights where to close the gap methodically.
          </li>
          <li>
            Human rights and contractor governance are becoming disclosure and audit
            topics — HRWG engagement is a proactive control, not a reactive project.
          </li>
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/internal-knowledge"
            className="inline-flex rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white hover:opacity-95"
          >
            社内資料アップロード · 示唆更新
          </Link>
          <Link
            href="/website-review"
            className="inline-flex rounded-lg bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-800"
          >
            公式サステナサイト · 週次レビュー
          </Link>
          <Link
            href="/benchmark"
            className="inline-flex rounded-lg border border-ink-300 bg-white px-4 py-2 text-sm font-medium text-ink-800 hover:bg-ink-50"
          >
            Open peer benchmark
          </Link>
          <Link
            href="/ai-brief"
            className="inline-flex rounded-lg border border-ink-300 bg-white px-4 py-2 text-sm font-medium text-ink-800 hover:bg-ink-50"
          >
            Draft AI brief
          </Link>
        </div>
      </section>
    </div>
  );
}
