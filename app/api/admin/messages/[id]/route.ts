import { NextResponse } from "next/server";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { deleteMessage, updateMessageStatus } from "@/lib/data/repository";
import type { MessageStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_STATUS: MessageStatus[] = ["pending", "approved", "rejected"];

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
  const body = (await request.json().catch(() => null)) as { status?: unknown } | null;
  const status = typeof body?.status === "string" ? body.status : "";

  if (!VALID_STATUS.includes(status as MessageStatus)) {
    return NextResponse.json({ error: "无效的留言状态。" }, { status: 400 });
  }

  try {
    const updated = await updateMessageStatus(id, status as MessageStatus);
    if (!updated) {
      return NextResponse.json({ error: "留言不存在。" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/messages] PATCH failed", error);
    return NextResponse.json({ error: "更新失败，请稍后再试。" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await requireEditor();
  if (denied) return denied;

  const { id } = await context.params;

  try {
    const deleted = await deleteMessage(id);
    if (!deleted) {
      return NextResponse.json({ error: "留言不存在。" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/messages] DELETE failed", error);
    return NextResponse.json({ error: "删除失败，请稍后再试。" }, { status: 500 });
  }
}
