import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { deleteGalleryImage, updateGalleryImage } from "@/lib/data/repository";
import { parseGalleryImageInput } from "@/lib/gallery-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = parseGalleryImageInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    await updateGalleryImage(id, parsed.value);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "LOCAL_UNSUPPORTED") {
      return NextResponse.json(
        { error: "本地预览模式不支持相册编辑，请先配置 Supabase。" },
        { status: 400 },
      );
    }
    console.error("[api/admin/gallery/images] PATCH failed", error);
    return NextResponse.json({ error: "保存照片失败，请稍后再试。" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;

  try {
    await deleteGalleryImage(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "LOCAL_UNSUPPORTED") {
      return NextResponse.json(
        { error: "本地预览模式不支持相册编辑，请先配置 Supabase。" },
        { status: 400 },
      );
    }
    console.error("[api/admin/gallery/images] DELETE failed", error);
    return NextResponse.json({ error: "删除照片失败，请稍后再试。" }, { status: 500 });
  }
}
