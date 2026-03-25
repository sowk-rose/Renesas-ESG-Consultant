import { computeBenchmarkGaps } from "@/lib/benchmark-insights";
import { maturityLabel } from "@/lib/benchmark";

/** Deterministic suggestions when OpenAI is unavailable. */
export function buildOfflineInternalInsights(corpus: string): string {
  if (!corpus.trim()) {
    return [
      "社内資料がまだ登録されていません。",
      "・「社内ナレッジ」画面から .txt / .md / .csv / .pdf をアップロードするか、長文を貼り付けて保存してください。",
      "・保存後に「示唆を更新」を実行すると、資料を踏まえたオフライン案内が表示されます（OPENAI_API_KEY がある場合はAI版に切り替わります）。",
    ].join("\n");
  }

  const gaps = computeBenchmarkGaps().slice(0, 3);
  const gapLines = gaps.length
    ? gaps.map(
        (g) =>
          `・${g.dimensionLabel}: 社内資料の記述と、外部が見ている成熟度（Renesas ${maturityLabel(g.renesas)} vs 先行 ${g.bestPeers.map((p) => p.name).join("/")} ${maturityLabel(g.bestPeers[0]?.maturity ?? "unknown")}）を突合し、ギャップ説明が社内資料と矛盾していないか確認してください。`
      )
    : ["・ピアギャップはプレースホルダ行列上、目立った差分なし（要・実データ検証）。"];

  const head = corpus.slice(0, 900).replace(/\s+/g, " ").trim();

  return [
    "社内ドキュメント優先のオフライン示唆（OPENAI未設定時）",
    "",
    "【社内コーパス要約（冒頭抜粋）】",
    head + (corpus.length > 900 ? "…" : ""),
    "",
    "【次のアクション案】",
    "・社内資料で確定した方針・KPI・タイムラインを、公式サイトレビュー／対投資家ストーリーと照合し、未反映の差分をリスト化する。",
    "・資料にない論点（例: CSRD、人的資本、サプライチェーンDD）は「未言及」としてリスク登録するか、関係部門確認のタスク化を検討。",
    "・更新のたびに本画面から再アップロードし、「示唆を更新」でフィード／ベンチマーク文脈と再合成する。",
    "",
    "【ベンチマーク照合メモ（内部行列ベース）】",
    ...gapLines,
  ].join("\n");
}
