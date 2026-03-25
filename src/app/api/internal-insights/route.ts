import { NextResponse } from "next/server";
import { benchmarkContextForAi } from "@/lib/benchmark-insights";
import { getAggregatedFeedItems, feedItemsToContextLines } from "@/lib/feeds";
import { getCorpusForPrompt } from "@/lib/internal-store";
import { buildOfflineInternalInsights } from "@/lib/internal-insights";
import { openaiChat } from "@/lib/openai";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SYSTEM = `あなたはルネサスエレクトロニクスのサステナビリティ戦略に詳しいシニアコンサルタントです。
【最重要】ユーザー文に含まれる「社内資料」セクションは機密扱いの一次情報です。示唆・リスク・推奨アクションは必ず社内資料の事実と整合させ、資料にない内容を「社内で確認が必要」として書き分けてください。
外部RSSやベンチマークメモは参考二次情報です。社内資料と矛盾する場合は社内資料を優先し、その差分を「対外的な説明とのギャップ」として指摘してください。
出力は日本語で、経営・実務が動けるように：(1)サマリー3行 (2)社内資料から読み取れる確定事項 (3)対外的・規制・ピアからの示唆とギャップ (4)優先アクション3–5（担当機能の例：サステナ、法務、調達、人事、IR）という構成にしてください。`;

export async function POST(req: Request) {
  let focus = "";
  try {
    const body = (await req.json()) as { focus?: string };
    if (typeof body?.focus === "string") focus = body.focus.trim().slice(0, 2000);
  } catch {
    /* optional body */
  }

  const corpus = await getCorpusForPrompt(72_000);
  const { items: feedItems } = await getAggregatedFeedItems();
  const feeds = feedItemsToContextLines(feedItems, 10);
  const bench = benchmarkContextForAi();

  const userPayload = [
    "【社内資料コーパス（アップロード順・新しいものが上）】",
    corpus || "(未登録)",
    "",
    "【参照：ピアベンチマーク内部メモ（検証用プレースホルダ）】",
    bench,
    "",
    "【参照：外部RSS見出し】",
    feeds,
    focus ? `\n【着目してほしい問い】\n${focus}` : "",
  ].join("\n");

  const ai = await openaiChat(SYSTEM, userPayload);
  const offline = buildOfflineInternalInsights(corpus);

  if (ai) {
    return NextResponse.json({
      insights: ai,
      mode: "openai" as const,
      internalCharApprox: corpus.length,
      feedCount: feedItems.length,
    });
  }

  return NextResponse.json({
    insights: offline,
    mode: "offline" as const,
    internalCharApprox: corpus.length,
    feedCount: feedItems.length,
  });
}
