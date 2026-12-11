import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { createGalleryGroup } from "@/lib/data/repository";
import { parseGalleryGroupInput } from "@/lib/gallery-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = parseGalleryGroupInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const id = await createGalleryGroup(parsed.value);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "GROUP_TAKEN") {
      return NextResponse.json(
        { error: "这个 Slug 已经被使用了，请换一个。" },
        { status: 409 },
      );
    }
    if (error instanceof Error && error.message === "LOCAL_UNSUPPORTED") {
      return NextResponse.json(
        { error: "本地预览模式不支持相册编辑，请先配置 Supabase。" },
        { status: 400 },
      );
    }
    console.error("[api/admin/gallery/groups] POST failed", error);
    return NextResponse.json({ error: "创建分组失败，请稍后再试。" }, { status: 500 });
  }
}
