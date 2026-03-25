/** Weekly snapshot & rule-based review of Renesas public sustainability web content. */

export const WEEKLY_REVALIDATE_SECONDS = 7 * 24 * 60 * 60; // 604800

export interface SitePageSnapshot {
  url: string;
  ok: boolean;
  status?: number;
  chars: number;
  fetchedAt: string;
}

export type ReviewSeverity = "info" | "watch" | "priority";

export interface SiteReviewFinding {
  id: string;
  severity: ReviewSeverity;
  title: string;
  detail: string;
}

export interface SiteReviewReport {
  refreshPolicyLabel: string;
  revalidateSeconds: number;
  snapshotAt: string;
  pages: SitePageSnapshot[];
  totalChars: number;
  findings: SiteReviewFinding[];
}

function parseReviewUrls(): string[] {
  const env = process.env.RENESAS_SITE_REVIEW_URLS?.trim();
  if (env) {
    return env
      .split(/[;\n]+/)
      .map((u) => u.trim())
      .filter((u) => u.startsWith("http"));
  }
  return [...DEFAULT_RENESAS_REVIEW_URLS];
}

/** Hub + main disclosure / responsibility pages (EN + JA hub). Override via env. */
export const DEFAULT_RENESAS_REVIEW_URLS: string[] = [
  "https://www.renesas.com/en/about/sustainability",
  "https://www.renesas.com/en/about/sustainability/materiality",
  "https://www.renesas.com/en/about/sustainability/strategy",
  "https://www.renesas.com/en/about/sustainability/target",
  "https://www.renesas.com/en/about/sustainability/climate-change",
  "https://www.renesas.com/en/about/sustainability/tcfd",
  "https://www.renesas.com/en/about/sustainability/supply-chain",
  "https://www.renesas.com/en/about/sustainability/human-rights",
  "https://www.renesas.com/en/about/sustainability/library",
  "https://www.renesas.com/ja/about/sustainability",
];

export function htmlToPlainText(html: string): string {
  let s = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ");
  s = s.replace(/<[^>]+>/g, " ");
  s = s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
  return s.replace(/\s+/g, " ").trim();
}

async function fetchPage(url: string): Promise<{
  url: string;
  ok: boolean;
  status?: number;
  text: string;
  fetchedAt: string;
}> {
  const fetchedAt = new Date().toISOString();
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        "User-Agent":
          "Mozilla/5.0 (compatible; RenesasESGMonitor/1.0; internal weekly sustainability site review)",
      },
      next: { revalidate: WEEKLY_REVALIDATE_SECONDS },
    });
    const html = await res.text();
    const text = htmlToPlainText(html);
    return { url, ok: res.ok, status: res.status, text, fetchedAt };
  } catch {
    return { url, ok: false, text: "", fetchedAt };
  }
}

function analyzeCombined(
  combined: string,
  snapshots: { url: string; ok: boolean; text: string }[]
): SiteReviewFinding[] {
  const findings: SiteReviewFinding[] = [];
  const t = combined;
  const lower = t.toLowerCase();

  const failed = snapshots.filter((s) => !s.ok || s.text.length < 200);
  if (failed.length) {
    findings.push({
      id: "fetch-partial",
      severity: "priority",
      title: "一部ページの取得に失敗、または本文が極端に短い",
      detail:
        "社内プロキシ・WAF・タイムアウトの可能性があります。失敗URLを確認し、許可リストまたはフェッチ先を見直してください。\n" +
        failed.map((s) => `・ ${s.url}`).join("\n"),
    });
  }

  const currentYear = new Date().getFullYear();
  const slugReport = combined.match(/report(20[2-3]\d)/i);
  const slugYear = slugReport ? Number(slugReport[1]) : 0;
  if (slugYear > 0 && currentYear >= slugYear + 2) {
    findings.push({
      id: "report-freshness-slug",
      severity: currentYear >= slugYear + 3 ? "priority" : "watch",
      title: "統合報告ページURL・ヒーロー導線の年度更新",
      detail: `本文またはリンクに \`report${slugYear}\` 形式の年度が残っているようです（${currentYear} 年現在）。新年度報告公開後、URLスラッグ・バナー・ダウンロード導線が最新版に置き換わっているか確認してください。`,
    });
  }

  const hasIssb =
    /\bissb\b/i.test(t) ||
    /ifrs\s*s1/i.test(lower) ||
    /ifrs\s*s2/i.test(lower);
  const hasCsrd = /\bcsrd\b/i.test(t) || /\besrs\b/i.test(lower);
  if (!hasIssb && !hasCsrd) {
    findings.push({
      id: "issb-csrd-narrative",
      severity: "watch",
      title: "ISSB / CSRD・ESRS との位置付けの明示",
      detail:
        "投資家・顧客向けに、IFRS S1/S2（ISSB）や EU CSRD / ESRS の開示枠組と自社開示の対応関係を、トップまたは「資料・インデックス」近辺で短く整理すると理解コストが下がります（半導体サプライチェーンで EU リスクに触れる文脈でも有効）。",
    });
  }

  const hasTnfd =
    /\btnfd\b/i.test(lower) ||
    /nature-?related/i.test(lower) ||
    /生物多様性|ネイチャー/.test(t);
  if (!hasTnfd) {
    findings.push({
      id: "tnfd-nature",
      severity: "info",
      title: "自然関連財務情報（TNFD 等）の扱い",
      detail:
        "TNFD レポートや「自然・水リスク」を開示概要に繋げる1文があると、海外機関投資家からの質問に先回りできます。環境セクションと生物多様性ページの相互リンクも検討ください。",
    });
  }

  const hasCsddd =
    /csddd|c\s*sd\s*dd|eu.*due\s*diligence/i.test(t) ||
    /supply\s*chain\s*due\s*diligence/i.test(lower) ||
    /デュー・ディリジェンス|サプライチェーンの実質的|\bEU\b/.test(t);
  if (!hasCsddd) {
    findings.push({
      id: "eu-supply-dd",
      severity: "watch",
      title: "EU サプライチェーン・デューディリジェンスとの接続",
      detail:
        "サプライチェーン・人権ページで、欧州のデューディリジェンス法制や顧客アンケート要求への対応ストーリーが一目で分かるように要約があると、調達・法務との説明整合が取りやすくなります。",
    });
  }

  const scopeCombined = /scope\s*3|スコープ\s*3/.test(lower);
  if (!scopeCombined) {
    findings.push({
      id: "scope3-visibility",
      severity: "watch",
      title: "Scope 3 / バリューチェーン GHG の見せ方",
      detail:
        "気候・目標ページで Scope 3 の位置付け（算定範囲、サプライヤー目標、限界）が冒頭で拾えるかを確認してください。SBTi 記述と数字の更新タイミングも揃えるとよいです。",
    });
  }

  const enBlob = snapshots
    .filter((s) => /\/en\//i.test(s.url))
    .map((s) => s.text)
    .join(" ");
  const jaBlob = snapshots
    .filter((s) => /\/ja\//i.test(s.url))
    .map((s) => s.text)
    .join(" ");

  if (jaBlob.length > 400) {
    const jaHasHumanCap =
      /人的資本|ヒューマンキャピタル/.test(jaBlob) ||
      /人的資本開示/.test(jaBlob);
    const enHasHumanCap =
      /human\s*capital/i.test(enBlob) ||
      /workforce|employee/i.test(enBlob.toLowerCase());
    if (enHasHumanCap && !jaHasHumanCap) {
      findings.push({
        id: "ja-human-capital-parity",
        severity: "info",
        title: "日英トーンの整合（人的資本・人権）",
        detail:
          "英語側で人的資本・ガバナンスの語りが強い場合、日本語トップやサステナハブでも同趣旨の要約があると、国内ステークホルダー向け説明がスムーズです。",
      });
    }
  }

  if (!/インデックス|index|gri|tcfd\s*content/i.test(lower)) {
    findings.push({
      id: "indexes",
      severity: "info",
      title: "GRI / TCFD コンテンツインデックスの発見しやすさ",
      detail:
        "ESG データ節やレポートダウンロード導線から、インデックスへのリンクが迷子になっていないか（モバイル表示含む）を確認してください。",
    });
  }

  return findings;
}

export async function getSiteReviewReport(): Promise<SiteReviewReport> {
  const urls = parseReviewUrls();
  const settled = await Promise.all(urls.map((u) => fetchPage(u)));
  const snapshotAt = new Date().toISOString();

  const snapshots: SitePageSnapshot[] = settled.map((s) => ({
    url: s.url,
    ok: s.ok && s.text.length >= 200,
    status: s.status,
    chars: s.text.length,
    fetchedAt: s.fetchedAt,
  }));

  const combined = settled.map((s) => s.text).join("\n\n");
  const findings = analyzeCombined(combined, settled);

  if (findings.length === 0) {
    findings.push({
      id: "no-major-flags",
      severity: "info",
      title: "ルールベースでは大きな欠落を検出しませんでした",
      detail:
        "取得テキストに主要トピックのキーワードが含まれています。ただし本機能は定型チェックに過ぎないため、実際の開示方針とは独立に OpenAI ブリーフや対外レートと突合してください。",
    });
  }

  return {
    refreshPolicyLabel: "週次（7日キャッシュ）",
    revalidateSeconds: WEEKLY_REVALIDATE_SECONDS,
    snapshotAt,
    pages: snapshots,
    totalChars: combined.length,
    findings,
  };
}
