import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";

const ROOT = path.join(process.cwd(), "data", "internal");
const UPLOADS = path.join(ROOT, "uploads");
const EXTRACTED = path.join(ROOT, "extracted");
const MANIFEST = path.join(ROOT, "manifest.json");

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const MAX_PASTE_CHARS = 500_000;

export interface InternalDocumentRecord {
  id: string;
  title: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  extension: string;
  extractedChars: number;
}

export interface ManifestShape {
  documents: InternalDocumentRecord[];
}

async function ensureDirs(): Promise<void> {
  await fs.mkdir(UPLOADS, { recursive: true });
  await fs.mkdir(EXTRACTED, { recursive: true });
}

async function readManifest(): Promise<ManifestShape> {
  try {
    const raw = await fs.readFile(MANIFEST, "utf-8");
    const p = JSON.parse(raw) as ManifestShape;
    if (!p.documents || !Array.isArray(p.documents)) return { documents: [] };
    return p;
  } catch {
    return { documents: [] };
  }
}

async function writeManifest(m: ManifestShape): Promise<void> {
  await fs.writeFile(MANIFEST, JSON.stringify(m, null, 2), "utf-8");
}

function normalizeExtension(filename: string): string {
  const base = path.basename(filename).toLowerCase();
  const m = base.match(/(\.[a-z0-9]{1,8})$/);
  return m ? m[1] : "";
}

const ALLOWED_EXT = new Set([".txt", ".md", ".csv", ".pdf"]);

export function isAllowedExtension(ext: string): boolean {
  return ALLOWED_EXT.has(ext.toLowerCase());
}

async function extractPlainText(
  ext: string,
  buffer: Buffer
): Promise<string> {
  const e = ext.toLowerCase();
  if (e === ".pdf") {
    const pdfParse = (await import("pdf-parse")).default;
    const res = await pdfParse(buffer);
    return (res.text ?? "").replace(/\s+/g, " ").trim();
  }
  return buffer.toString("utf-8").replace(/\u0000/g, "").trim();
}

export async function addDocumentFromFile(params: {
  file: File;
  title?: string;
}): Promise<InternalDocumentRecord> {
  await ensureDirs();
  const originalFilename = path.basename(params.file.name || "upload");
  const ext = normalizeExtension(originalFilename);
  if (!ext || !isAllowedExtension(ext)) {
    throw new Error(`許可されていない拡張子です（.txt / .md / .csv / .pdf のみ）`);
  }
  const buf = Buffer.from(await params.file.arrayBuffer());
  if (buf.length > MAX_UPLOAD_BYTES) {
    throw new Error(`ファイルサイズ上限は ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB です`);
  }
  const text = await extractPlainText(ext, buf);
  if (text.length < 20) {
    throw new Error("抽出テキストが短すぎます。ファイルの中身を確認してください。");
  }

  const id = randomUUID();
  const storedName = `${id}${ext}`;
  await fs.writeFile(path.join(UPLOADS, storedName), buf);
  await fs.writeFile(path.join(EXTRACTED, `${id}.txt`), text, "utf-8");

  const title =
    (params.title?.trim() || "").slice(0, 200) ||
    originalFilename.replace(/\.[^.]+$/, "");

  const record: InternalDocumentRecord = {
    id,
    title,
    originalFilename,
    mimeType: params.file.type || "application/octet-stream",
    size: buf.length,
    uploadedAt: new Date().toISOString(),
    extension: ext,
    extractedChars: text.length,
  };

  const manifest = await readManifest();
  manifest.documents.unshift(record);
  await writeManifest(manifest);
  return record;
}

export async function addDocumentFromPaste(params: {
  title: string;
  text: string;
}): Promise<InternalDocumentRecord> {
  await ensureDirs();
  const text = params.text.trim();
  if (text.length < 20) {
    throw new Error("テキストが短すぎます。");
  }
  if (text.length > MAX_PASTE_CHARS) {
    throw new Error(`貼り付けは最大 ${MAX_PASTE_CHARS.toLocaleString()} 文字までです`);
  }

  const id = randomUUID();
  const title = params.title.trim().slice(0, 200) || `貼り付け ${id.slice(0, 8)}`;
  const buf = Buffer.from(text, "utf-8");
  await fs.writeFile(path.join(UPLOADS, `${id}.txt`), buf);
  await fs.writeFile(path.join(EXTRACTED, `${id}.txt`), text, "utf-8");

  const record: InternalDocumentRecord = {
    id,
    title,
    originalFilename: "(paste)",
    mimeType: "text/plain",
    size: buf.length,
    uploadedAt: new Date().toISOString(),
    extension: ".txt",
    extractedChars: text.length,
  };

  const manifest = await readManifest();
  manifest.documents.unshift(record);
  await writeManifest(manifest);
  return record;
}

export async function listDocuments(): Promise<InternalDocumentRecord[]> {
  const manifest = await readManifest();
  return [...manifest.documents].sort(
    (a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt)
  );
}

export async function deleteDocument(id: string): Promise<boolean> {
  const manifest = await readManifest();
  const idx = manifest.documents.findIndex((d) => d.id === id);
  if (idx === -1) return false;
  const [removed] = manifest.documents.splice(idx, 1);
  await writeManifest(manifest);

  await ensureDirs();
  try {
    await fs.unlink(path.join(EXTRACTED, `${id}.txt`));
  } catch {
    /* noop */
  }
  try {
    const ext = removed.extension || "";
    await fs.unlink(path.join(UPLOADS, `${id}${ext}`));
  } catch {
    try {
      await fs.unlink(path.join(UPLOADS, `${id}.txt`));
    } catch {
      /* noop */
    }
  }
  return true;
}

/** Concatenate extracted text for AI (newest first), capped. */
export async function getCorpusForPrompt(maxChars = 70_000): Promise<string> {
  const docs = await listDocuments();
  const parts: string[] = [];
  let used = 0;

  for (const d of docs) {
    const p = path.join(EXTRACTED, `${d.id}.txt`);
    let text: string;
    try {
      text = await fs.readFile(p, "utf-8");
    } catch {
      continue;
    }
    const header = `\n--- 社内資料: ${d.title}（アップロード: ${d.uploadedAt}） ---\n`;
    const block = header + text;
    if (used + block.length > maxChars) {
      const rest = maxChars - used - header.length;
      if (rest > 200) {
        parts.push(header + text.slice(0, rest) + "\n…(以下省略)…");
      }
      break;
    }
    parts.push(block);
    used += block.length;
  }

  return parts.join("\n").trim();
}

export async function getDocumentCount(): Promise<number> {
  const m = await readManifest();
  return m.documents.length;
}
