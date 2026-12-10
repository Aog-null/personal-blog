import { NextResponse } from "next/server";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { createPost, getAllPosts } from "@/lib/data/repository";
import { parsePostInput } from "@/lib/post-input";
import { generateSlug } from "@/lib/slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "未登录或登录已过期。" }, { status: 401 });
  }
  if (!hasRole(user, ["admin", "editor"])) {
    return NextResponse.json({ error: "没有访问权限。" }, { status: 403 });
  }

  try {
    return NextResponse.json({ posts: await getAllPosts() });
  } catch (error) {
    console.error("[api/admin/posts] GET failed", error);
    return NextResponse.json({ error: "读取文章失败，请稍后再试。" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "未登录或登录已过期。" }, { status: 401 });
  }
  if (!hasRole(user, ["admin", "editor"])) {
    return NextResponse.json({ error: "没有访问权限。" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = parsePostInput(body, {
    fallbackSlug: generateSlug(),
    fallbackPublishedAt: new Date().toISOString(),
  });

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const post = await createPost(parsed.value);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "SLUG_TAKEN") {
      return NextResponse.json(
        { error: "这个 Slug 已经被使用了，请换一个。" },
        { status: 409 },
      );
    }
    console.error("[api/admin/posts] POST failed", error);
    return NextResponse.json({ error: "保存文章失败，请稍后再试。" }, { status: 500 });
  }
}
