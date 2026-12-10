import { NextResponse } from "next/server";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { deletePost, getPostById, updatePost } from "@/lib/data/repository";
import { parsePostInput } from "@/lib/post-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function requireEditor() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "未登录或登录已过期。" }, { status: 401 });
  }
  if (!hasRole(user, ["admin", "editor"])) {
    return NextResponse.json({ error: "没有访问权限。" }, { status: 403 });
  }
  return null;
}

export async function PATCH(request: Request, context: RouteContext) {
  const denied = await requireEditor();
  if (denied) return denied;

  const { id } = await context.params;

  try {
    const existing = await getPostById(id);
    if (!existing) {
      return NextResponse.json({ error: "文章不存在。" }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = parsePostInput(body, {
      fallbackSlug: existing.slug,
      fallbackPublishedAt: existing.publishedAt,
    });

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const post = await updatePost(id, parsed.value);
    if (!post) {
      return NextResponse.json({ error: "文章不存在。" }, { status: 404 });
    }
    return NextResponse.json({ post });
  } catch (error) {
    if (error instanceof Error && error.message === "SLUG_TAKEN") {
      return NextResponse.json(
        { error: "这个 Slug 已经被使用了，请换一个。" },
        { status: 409 },
      );
    }
    console.error("[api/admin/posts] PATCH failed", error);
    return NextResponse.json({ error: "保存文章失败，请稍后再试。" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await requireEditor();
  if (denied) return denied;

  const { id } = await context.params;

  try {
    const deleted = await deletePost(id);
    if (!deleted) {
      return NextResponse.json({ error: "文章不存在。" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/posts] DELETE failed", error);
    return NextResponse.json({ error: "删除文章失败，请稍后再试。" }, { status: 500 });
  }
}
