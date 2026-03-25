import { NextResponse } from "next/server";
import {
  addDocumentFromFile,
  addDocumentFromPaste,
  listDocuments,
  MAX_PASTE_CHARS,
} from "@/lib/internal-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const documents = await listDocuments();
  return NextResponse.json({ documents });
}

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") ?? "";

  try {
    if (contentType.includes("application/json")) {
      const body = (await req.json()) as {
        title?: string;
        text?: string;
      };
      const text = typeof body.text === "string" ? body.text : "";
      const title = typeof body.title === "string" ? body.title : "";
      if (!text.trim()) {
        return NextResponse.json({ error: "text が空です" }, { status: 400 });
      }
      if (text.length > MAX_PASTE_CHARS) {
        return NextResponse.json(
          { error: `貼り付けは ${MAX_PASTE_CHARS} 文字までです` },
          { status: 400 }
        );
      }
      const record = await addDocumentFromPaste({ title, text });
      return NextResponse.json({ document: record });
    }

    const form = await req.formData();
    const file = form.get("file");
    const titleField = form.get("title");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "file が必要です（または JSON で title + text を送ってください）" },
        { status: 400 }
      );
    }

    const title =
      typeof titleField === "string" ? titleField : undefined;
    const record = await addDocumentFromFile({ file, title });
    return NextResponse.json({ document: record });
  } catch (e) {
    const message = e instanceof Error ? e.message : "アップロードに失敗しました";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
