import Link from "next/link";
import { getSiteReviewReport } from "@/lib/renesas-site-review";

export const revalidate = 604800;

function severityStyle(sev: string) {
  switch (sev) {
    case "priority":
      return "bg-red-50 text-red-900 ring-red-200";
    case "watch":
      return "bg-amber-50 text-amber-900 ring-amber-200";
    default:
      return "bg-ink-50 text-ink-700 ring-ink-200";
  }
}

function severityLabel(sev: string) {
  switch (sev) {
    case "priority":
      return "優先";
    case "watch":
      return "注視";
    default:
      return "情報";
  }
}

export default async function WebsiteReviewPage() {
  const report = await getSiteReviewReport();
  const nextApprox = new Date(
    Date.parse(report.snapshotAt) + report.revalidateSeconds * 1000
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header>
        <p className="text-sm font-medium text-accent">公式サイト · 週次レビュー</p>
        <h2 className="mt-1 text-2xl font-semibold text-ink-900">
          ルネサス サステナビリティサイトの見直しポイント
        </h2>
        <p className="mt-2 text-ink-600 text-balance">
          公開ページを週次キャッシュで取得し、開示・同業他社動向でよく問われる論点に照らして不足や更新余地を機械的に指摘します。実際の開示判断は必ず社内プロセスで確認してください。
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <a
            href="https://www.renesas.com/en/about/sustainability"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-accent hover:text-accent-muted"
          >
            公式サイト（英語）↗
          </a>
          <span className="text-ink-300">|</span>
          <a
            href="https://www.renesas.com/ja/about/sustainability"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-accent hover:text-accent-muted"
          >
            公式サイト（日本語）↗
          </a>
        </div>
      </header>

      <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm text-sm text-ink-700 space-y-2">
        <p>
          <span className="font-semibold text-ink-900">更新ポリシー:</span>{" "}
          {report.refreshPolicyLabel}
          （Next.js の <code className="rounded bg-ink-100 px-1">revalidate = 604800</code>{" "}
          および各フェッチの週次ISR）
        </p>
        <p>
          <span className="font-semibold text-ink-900">このスナップショット時刻:</span>{" "}
          {new Date(report.snapshotAt).toLocaleString("ja-JP", {
            timeZone: "Asia/Tokyo",
          })}{" "}
          (JST)
        </p>
        <p className="text-ink-500">
          おおよその次回再検証目安:{" "}
          {nextApprox.toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}（アクセス状況により前後）
        </p>
        <p>
          <span className="font-semibold text-ink-900">取得文字数合計:</span>{" "}
          {report.totalChars.toLocaleString()} 文字 ·{" "}
          <span className="font-semibold text-ink-900">対象URL数:</span> {report.pages.length}
        </p>
        <p className="text-xs text-ink-500">
          URL リストは{" "}
          <code className="rounded bg-ink-100 px-1">RENESAS_SITE_REVIEW_URLS</code>{" "}
          で上書き可能（セミコロン区切り）。
        </p>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-ink-100 px-5 py-3 font-semibold text-ink-900">
          見直し・健全性チェック結果
        </div>
        <ul className="divide-y divide-ink-100">
          {report.findings.map((f) => (
            <li key={f.id} className="px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${severityStyle(f.severity)}`}
                >
                  {severityLabel(f.severity)}
                </span>
                <span className="text-xs text-ink-400 font-mono">{f.id}</span>
              </div>
              <h3 className="mt-2 font-semibold text-ink-900">{f.title}</h3>
              <p className="mt-2 text-sm text-ink-600 whitespace-pre-wrap text-balance">
                {f.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-ink-900">取得対象ページ</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {report.pages.map((p) => (
            <li key={p.url} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="text-accent hover:text-accent-muted break-all"
              >
                {p.url}
              </a>
              <span className={p.ok ? "text-emerald-700 text-xs" : "text-red-600 text-xs"}>
                {p.ok ? `OK · ${p.chars.toLocaleString()} 字` : "要確認"}
              </span>
              {p.status ? (
                <span className="text-ink-400 text-xs">HTTP {p.status}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          className="text-sm font-medium text-ink-600 hover:text-ink-900"
        >
          ← Executive brief
        </Link>
        <Link
          href="/ai-brief"
          className="text-sm font-medium text-accent hover:text-accent-muted"
        >
          AI ブリーフで深掘り →
        </Link>
      </div>
    </div>
  );
}
