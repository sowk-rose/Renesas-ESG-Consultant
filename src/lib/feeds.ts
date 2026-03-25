import { parseRssItems, type ParsedRssItem } from "@/lib/parse-rss";

export interface EnrichedFeedItem extends ParsedRssItem {
  source: string;
  fetchedAt: string;
}

export interface FeedSource {
  id: string;
  label: string;
  url: string;
}

/** Curated ESG / climate / policy oriented RSS endpoints — adjust for your org’s allowlist. */
export const DEFAULT_FEED_SOURCES: FeedSource[] = [
  {
    id: "carbonbrief",
    label: "Carbon Brief",
    url: "https://www.carbonbrief.org/feed/",
  },
  {
    id: "un-climate",
    label: "UN News · Climate",
    url: "https://news.un.org/feed/subscribe/en/news/topic/climate-change/feed/rss.xml",
  },
  {
    id: "europa-climate",
    label: "EU · Climate action news",
    url: "https://climate.ec.europa.eu/news-and-events/news/news-specific/rss.xml",
  },
  {
    id: "reuters-sustainability",
    label: "Reuters · Environment",
    url: "https://feeds.reuters.com/reuters/environment",
  },
];

function parseFeedDate(pubDate: string): number {
  const t = Date.parse(pubDate);
  return Number.isNaN(t) ? 0 : t;
}

function mergeFeedUrls(): FeedSource[] {
  const extra = process.env.ESG_EXTRA_RSS_URLS;
  const bases = [...DEFAULT_FEED_SOURCES];
  if (extra?.trim()) {
    extra.split(/[;\n]+/).forEach((part, i) => {
      const url = part.trim();
      if (url.startsWith("http")) {
        bases.push({
          id: `custom-${i}`,
          label: "Custom feed",
          url,
        });
      }
    });
  }
  return bases;
}

async function fetchOneSource(
  source: FeedSource
): Promise<EnrichedFeedItem[]> {
  const fetchedAt = new Date().toISOString();
  const res = await fetch(source.url, {
    headers: {
      Accept: "application/rss+xml, application/xml, text/xml, */*",
      "User-Agent": "RenesasESGMonitor/1.0 (+internal)",
    },
    next: { revalidate: 300 },
  });
  if (!res.ok) {
    console.warn(`RSS fetch failed ${source.id}: ${res.status}`);
    return [];
  }
  const xml = await res.text();
  const parsed = parseRssItems(xml, 12);
  return parsed.map((p) => ({
    ...p,
    source: source.label,
    fetchedAt,
  }));
}

export async function getAggregatedFeedItems(): Promise<{
  items: EnrichedFeedItem[];
  errors: string[];
}> {
  const sources = mergeFeedUrls();
  const errors: string[] = [];
  const settled = await Promise.allSettled(
    sources.map((s) => fetchOneSource(s))
  );
  const all: EnrichedFeedItem[] = [];
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") all.push(...r.value);
    else errors.push(`${sources[i].id}: ${String(r.reason)}`);
  });

  const seen = new Set<string>();
  const deduped: EnrichedFeedItem[] = [];
  for (const it of all) {
    const key = it.link.split("?")[0];
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(it);
  }

  deduped.sort(
    (a, b) => parseFeedDate(b.pubDate) - parseFeedDate(a.pubDate)
  );

  return { items: deduped.slice(0, 40), errors };
}

/** Snapshot text for AI / offline insight blocks. */
export function feedItemsToContextLines(items: EnrichedFeedItem[], max = 12): string {
  return items
    .slice(0, max)
    .map(
      (i) =>
        `- [${i.source}] ${i.title}${i.pubDate ? ` (${i.pubDate})` : ""} — ${i.link}`
    )
    .join("\n");
}
