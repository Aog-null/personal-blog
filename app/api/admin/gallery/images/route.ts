import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { createGalleryImage } from "@/lib/data/repository";
import { parseGalleryImageInput } from "@/lib/gallery-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const groupId = typeof body?.groupId === "string" ? body.groupId.trim() : "";
  if (!/^[0-9a-f-]{36}$/i.test(groupId)) {
    return NextResponse.json({ error: "分组不存在。" }, { status: 400 });
  }

  const parsed = parseGalleryImageInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const id = await createGalleryImage(groupId, parsed.value);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "LOCAL_UNSUPPORTED") {
      return NextResponse.json(
        { error: "本地预览模式不支持相册编辑，请先配置 Supabase。" },
        { status: 400 },
      );
    }
    console.error("[api/admin/gallery/images] POST failed", error);
    return NextResponse.json({ error: "添加照片失败，请稍后再试。" }, { status: 500 });
  }
}
