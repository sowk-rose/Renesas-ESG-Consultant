import Link from "next/link";

const nav = [
  { href: "/", label: "Executive brief" },
  { href: "/monitoring", label: "Signals & horizon" },
  { href: "/benchmark", label: "Peer benchmark" },
  { href: "/website-review", label: "公式サイトレビュー" },
  { href: "/internal-knowledge", label: "社内ナレッジ" },
  { href: "/playbooks", label: "Playbooks" },
  { href: "/ai-brief", label: "AI brief" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-ink-50 text-ink-900">
      <aside className="md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-ink-200 bg-white md:min-h-screen">
        <div className="p-4 md:p-6 border-b border-ink-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Internal tool
          </p>
          <h1 className="mt-1 text-lg font-semibold text-ink-900 leading-tight">
            Renesas ESG Monitor
          </h1>
          <p className="mt-2 text-xs text-ink-600 text-balance">
            Foresight, signals, and peer context for sustainability leadership.
          </p>
        </div>
        <nav className="p-3 flex flex-row flex-wrap gap-1 md:flex-col md:gap-0">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 hover:text-accent md:block"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 min-w-0 p-4 md:p-8 lg:p-10">{children}</main>
    </div>
  );
}
