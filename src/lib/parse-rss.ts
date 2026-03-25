/** Minimal RSS 2.0 item extraction without extra dependencies. */

export interface ParsedRssItem {
  title: string;
  link: string;
  pubDate: string;
  description?: string;
}

function stripCdata(s: string): string {
  const m = s.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  return m ? m[1].trim() : s.trim();
}

function extractInner(xml: string, tag: string): string {
  const re = new RegExp(
    `<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`,
    "i"
  );
  const m = xml.match(re);
  if (!m) return "";
  let inner = m[1].replace(/^\s+|\s+$/g, "");
  inner = stripCdata(inner);
  return inner.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export function parseRssItems(xml: string, limit = 25): ParsedRssItem[] {
  const items: ParsedRssItem[] = [];
  const re = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml)) !== null && items.length < limit) {
    const block = m[1];
    const title = extractInner(block, "title");
    let link = extractInner(block, "link");
    if (!link) link = extractInner(block, "guid");
    const pubDate = extractInner(block, "pubDate");
    const description = extractInner(block, "description");
    if (title && link) {
      items.push({ title, link, pubDate: pubDate || "", description });
    }
  }
  return items;
}
