import { NextResponse } from "next/server";
import { deleteDocument } from "@/lib/internal-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  if (!id) {
    return NextResponse.json({ error: "id が必要です" }, { status: 400 });
  }
  const ok = await deleteDocument(id);
  if (!ok) {
    return NextResponse.json({ error: "見つかりません" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
