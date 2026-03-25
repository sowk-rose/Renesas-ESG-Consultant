"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Doc = {
  id: string;
  title: string;
  originalFilename: string;
  uploadedAt: string;
  extractedChars: number;
  extension: string;
};

export default function InternalKnowledgePage() {
  const [documents, setDocuments] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [fileTitle, setFileTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [insights, setInsights] = useState("");
  const [insightMode, setInsightMode] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [focus, setFocus] = useState("");

  const loadDocs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/internal-documents", { cache: "no-store" });
      const data = (await res.json()) as { documents?: Doc[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? "一覧の取得に失敗しました");
      setDocuments(data.documents ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "一覧エラー");
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocs();
  }, [loadDocs]);

  async function onUploadFile(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const input = form.elements.namedItem("file") as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) {
      setError("ファイルを選択してください");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (fileTitle.trim()) fd.append("title", fileTitle.trim());
      const res = await fetch("/api/internal-documents", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "アップロード失敗");
      setFileTitle("");
      input.value = "";
      await loadDocs();
    } catch (e) {
      setError(e instanceof Error ? e.message : "アップロードエラー");
    } finally {
      setUploading(false);
    }
  }

  async function onPasteSave(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setUploading(true);
    setError(null);
    try {
      const res = await fetch("/api/internal-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: pasteTitle, text: pasteText }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "保存失敗");
      setPasteTitle("");
      setPasteText("");
      await loadDocs();
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存エラー");
    } finally {
      setUploading(false);
    }
  }

  async function onDelete(id: string) {
    if (!confirm("この社内資料を削除しますか？")) return;
    setError(null);
    const res = await fetch(`/api/internal-documents/${id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "削除に失敗しました");
      return;
    }
    setInsights("");
    setInsightMode(null);
    await loadDocs();
  }

  async function refreshInsights() {
    setInsightLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/internal-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focus: focus.trim() || undefined }),
      });
      const data = (await res.json()) as {
        insights?: string;
        mode?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "示唆の生成に失敗しました");
      setInsights(data.insights ?? "");
      setInsightMode(data.mode ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "示唆エラー");
    } finally {
      setInsightLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header>
        <p className="text-sm font-medium text-accent">社内ナレッジ</p>
        <h2 className="mt-1 text-2xl font-semibold text-ink-900">
          資料アップロードと示唆の更新
        </h2>
        <p className="mt-2 text-ink-600 text-balance">
          方針メモ、対応計画、Board 資料のドラフトなどを登録します。保存されたテキストは
          <strong> サーバー上の data/internal </strong>
          に置かれ（Git 対象外）、「示唆を更新」で RSS・ベンチマーク文脈とあわせて AI
          （またはオフライン）が再合成します。機密情報の取り扱いポリシーに従ってご利用ください。
        </p>
      </header>

      {error ? (
        <div
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <section className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={onUploadFile}
          className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm space-y-3"
        >
          <h3 className="font-semibold text-ink-900">ファイルアップロード</h3>
          <p className="text-xs text-ink-500">
            .txt / .md / .csv / .pdf · 最大 8MB（PDF はサーバー側でテキスト抽出）
          </p>
          <input
            name="file"
            type="file"
            accept=".txt,.md,.csv,.pdf,text/plain,text/csv,application/pdf"
            className="block w-full text-sm text-ink-700"
            disabled={uploading}
          />
          <input
            type="text"
            placeholder="表示タイトル（省略時はファイル名）"
            value={fileTitle}
            onChange={(e) => setFileTitle(e.target.value)}
            className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
            disabled={uploading}
          />
          <button
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-50"
          >
            {uploading ? "処理中…" : "アップロードして保存"}
          </button>
        </form>

        <form
          onSubmit={onPasteSave}
          className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm space-y-3"
        >
          <h3 className="font-semibold text-ink-900">テキスト貼り付け</h3>
          <input
            type="text"
            placeholder="タイトル"
            value={pasteTitle}
            onChange={(e) => setPasteTitle(e.target.value)}
            className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
            disabled={uploading}
          />
          <textarea
            placeholder="社内メモやスライドからコピーした本文…"
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={8}
            className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm font-mono"
            disabled={uploading}
          />
          <button
            type="submit"
            disabled={uploading || pasteText.trim().length < 20}
            className="rounded-lg border border-ink-300 bg-white px-4 py-2 text-sm font-medium hover:bg-ink-50 disabled:opacity-50"
          >
            テキストを保存
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-ink-900">登録済み資料</h3>
          <button
            type="button"
            onClick={() => void loadDocs()}
            className="text-sm font-medium text-accent hover:text-accent-muted"
          >
            一覧を再読込
          </button>
        </div>
        {loading ? (
          <p className="text-sm text-ink-500">読み込み中…</p>
        ) : documents.length === 0 ? (
          <p className="text-sm text-ink-600">まだ資料がありません。</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {documents.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ink-900">{d.title}</p>
                  <p className="text-xs text-ink-500 mt-1">
                    {d.originalFilename} · {d.extractedChars.toLocaleString()} 字 ·{" "}
                    {new Date(d.uploadedAt).toLocaleString("ja-JP")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onDelete(d.id)}
                  className="shrink-0 text-xs text-red-700 hover:underline"
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-dashed border-forest/30 bg-forest/5 p-6 space-y-4">
        <h3 className="font-semibold text-ink-900">コンサル風示唆（社内資料を最優先）</h3>
        <textarea
          placeholder="着目点（任意）：例）CSRD 対応のガバナンスで法務と何を揃えるか"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void refreshInsights()}
            disabled={insightLoading}
            className="rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white hover:opacity-95 disabled:opacity-50"
          >
            {insightLoading ? "生成中…" : "示唆を更新"}
          </button>
          {insightMode ? (
            <span className="text-xs text-ink-600">
              モード: {insightMode === "openai" ? "OpenAI" : "オフライン（既定ルール）"}
            </span>
          ) : null}
        </div>
        {insights ? (
          <pre className="whitespace-pre-wrap text-sm text-ink-800 bg-white rounded-lg border border-ink-200 p-4 max-h-[480px] overflow-y-auto">
            {insights}
          </pre>
        ) : (
          <p className="text-sm text-ink-600">
            資料を登録したあと「示唆を更新」を押すと、最新の社内コーパスを踏まえた内容がここに表示されます。
          </p>
        )}
      </section>

      <p className="text-xs text-ink-500">
        本番では VPN / SSO 配下に置き、必要に応じてオブジェクトストレージ＋暗号化へ載せ替えてください。
      </p>

      <Link href="/" className="text-sm font-medium text-ink-600 hover:text-ink-900">
        ← Executive brief
      </Link>
    </div>
  );
}
