"use client";

import { useState } from "react";

export default function AiBriefPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runBrief() {
    setLoading(true);
    setError(null);
    setOutput("");
    try {
      const res = await fetch("/api/ai-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });
      const data = (await res.json()) as { brief?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setOutput(data.brief ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h2 className="text-2xl font-semibold text-ink-900">AI executive brief</h2>
        <p className="mt-2 text-ink-600 text-balance">
          Paste a long article, regulatory excerpt, or internal note. The server returns
          a short decision-oriented brief. With <code className="text-xs bg-ink-100 px-1 rounded">OPENAI_API_KEY</code>{" "}
          set, responses use the OpenAI API; otherwise a deterministic local summary is
          returned for demo use.
        </p>
      </header>

      <div className="space-y-3">
        <label htmlFor="brief-in" className="block text-sm font-medium text-ink-800">
          Source text
        </label>
        <textarea
          id="brief-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={10}
          className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm text-ink-900 shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          placeholder="Paste text to summarize for executives..."
        />
        <button
          type="button"
          onClick={runBrief}
          disabled={loading || !input.trim()}
          className="rounded-lg bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-50"
        >
          {loading ? "Generating…" : "Generate brief"}
        </button>
        {error ? (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      {output ? (
        <section className="rounded-xl border border-ink-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-500">
            Brief
          </h3>
          <div className="mt-3 whitespace-pre-wrap text-sm text-ink-800">{output}</div>
        </section>
      ) : null}
    </div>
  );
}
