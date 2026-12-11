import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "本地预览模式不支持上传，请先配置 Supabase。" },
      { status: 400 },
    );
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "请选择要上传的图片。" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "只能上传图片文件。" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "图片不能超过 5MB。" }, { status: 400 });
  }

  const extFromName = file.name.includes(".") ? file.name.split(".").pop() ?? "" : "";
  const ext = (extFromName || file.type.split("/")[1] || "jpg")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const path = `${new Date().toISOString().slice(0, 10)}/${Date.now().toString(36)}-${crypto
    .randomUUID()
    .slice(0, 8)}.${ext || "jpg"}`;

  try {
    const supabase = getSupabase();
    const { error } = await supabase.storage.from("gallery").upload(path, file, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from("gallery").getPublicUrl(path);
    return NextResponse.json({ ok: true, url: data.publicUrl });
  } catch (error) {
    console.error("[api/admin/gallery/upload] failed", error);
    return NextResponse.json({ error: "上传失败，请稍后再试。" }, { status: 500 });
  }
}
