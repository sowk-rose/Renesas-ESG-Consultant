const playbooks = [
  {
    title: "Regulatory surprise → impact memo",
    items: [
      "Trigger: new law / guidance / major investor letter",
      "Owner: Sustainability lead + Legal (1-page)",
      "Output: materiality touchpoints, 90-day actions, escalation criteria",
    ],
  },
  {
    title: "Cross-functional kickoff (HR · Procurement · Legal)",
    items: [
      "Agenda: issue definition, data already held, gaps, decision rights",
      "Pre-read: benchmark row + one external reference link",
      "Exit: named tasks with dates, not just awareness",
    ],
  },
  {
    title: "Executive briefing (10-minute version)",
    items: [
      "Slide 1: So what for Renesas (one sentence)",
      "Slide 2: External clock (regulation / peers / investors)",
      "Slide 3: Three actions + owners + what we need from leadership",
    ],
  },
];

export default function PlaybooksPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h2 className="text-2xl font-semibold text-ink-900">Playbooks & repeatable workflows</h2>
        <p className="mt-2 text-ink-600 text-balance">
          Lightweight, decision-oriented checklists you can copy into your own templates.
          Extend with your internal workflow IDs and document links.
        </p>
      </header>

      <div className="space-y-4">
        {playbooks.map((p) => (
          <article
            key={p.title}
            className="rounded-xl border border-ink-200 bg-white p-6 shadow-sm"
          >
            <h3 className="font-semibold text-lg text-ink-900">{p.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-700">
              {p.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-ink-400 shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
