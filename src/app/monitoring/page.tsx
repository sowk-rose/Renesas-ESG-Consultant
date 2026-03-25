import { REGULATORY_SIGNALS } from "@/lib/monitoring";
import { SeverityBadge } from "@/components/SeverityBadge";

export default function MonitoringPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header>
        <h2 className="text-2xl font-semibold text-ink-900">Signals & horizon scan</h2>
        <p className="mt-2 text-ink-600 max-w-2xl text-balance">
          Structured watch-list for regulations, markets, and society. Replace seed data
          with RSS, News API, and internal issue trackers. Each item is written for
          executive skim: impact, urgency, and who to engage.
        </p>
      </header>

      <div className="rounded-lg bg-forest/10 border border-forest/20 px-4 py-3 text-sm text-ink-800">
        <strong className="text-forest">Integration hint:</strong> add server-side fetchers
        for EU Official Journal feeds, SEC releases, and tier-1 newswires; tag by theme
        (climate, human rights, governance) for this view.
      </div>

      <ul className="space-y-4">
        {REGULATORY_SIGNALS.map((s) => (
          <li
            key={s.id}
            className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-ink-500">{s.source}</p>
                <h3 className="mt-1 text-lg font-semibold text-ink-900">{s.title}</h3>
              </div>
              <SeverityBadge severity={s.severity} />
            </div>
            <p className="mt-3 text-sm text-ink-600 text-balance">{s.summary}</p>
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase text-ink-500">Early actions</p>
              <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-ink-700">
                {s.suggestedActions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
            <p className="mt-4 text-xs text-ink-400">Last updated {s.updated}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
