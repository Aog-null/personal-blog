import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteUserRecord, getUserById, updateUserRecord } from "@/lib/data/repository";
import { hashPassword } from "@/lib/password";
import { isValidPassword } from "@/lib/user-input";
import type { UserRole, UserStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "未登录或登录已过期。" }, { status: 401 });
  }
  if (currentUser.role !== "admin") {
    return NextResponse.json({ error: "只有管理员可以管理用户。" }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === currentUser.id) {
    return NextResponse.json(
      { error: "请在「我的账号」中修改自己的密码。" },
      { status: 400 },
    );
  }

  const target = await getUserById(id);
  if (!target) {
    return NextResponse.json({ error: "用户不存在。" }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "请求内容格式不正确。" }, { status: 400 });
  }

  const patch: {
    name?: string;
    role?: UserRole;
    status?: UserStatus;
    passwordHash?: string;
  } = {};

  if (body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 20) {
      return NextResponse.json({ error: "姓名需要 1-20 个字符。" }, { status: 400 });
    }
    patch.name = name;
  }

  if (body.role !== undefined) {
    if (body.role !== "admin" && body.role !== "editor" && body.role !== "member") {
      return NextResponse.json({ error: "无效的用户角色。" }, { status: 400 });
    }
    patch.role = body.role;
  }

  if (body.status !== undefined) {
    if (body.status !== "active" && body.status !== "disabled") {
      return NextResponse.json({ error: "无效的账号状态。" }, { status: 400 });
    }
    patch.status = body.status;
  }

  if (body.password !== undefined) {
    const password = typeof body.password === "string" ? body.password : "";
    if (!isValidPassword(password)) {
      return NextResponse.json({ error: "密码长度需要在 8-72 个字符之间。" }, { status: 400 });
    }
    patch.passwordHash = hashPassword(password);
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "没有需要更新的内容。" }, { status: 400 });
  }

  try {
    const user = await updateUserRecord(id, patch);
    if (!user) {
      return NextResponse.json({ error: "用户不存在。" }, { status: 404 });
    }
    return NextResponse.json({ user });
  } catch (error) {
    console.error("[api/admin/users] PATCH failed", error);
    return NextResponse.json({ error: "更新用户失败，请稍后再试。" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "未登录或登录已过期。" }, { status: 401 });
  }
  if (currentUser.role !== "admin") {
    return NextResponse.json({ error: "只有管理员可以管理用户。" }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === currentUser.id) {
    return NextResponse.json({ error: "不能删除当前登录的账号。" }, { status: 400 });
  }

  try {
    const deleted = await deleteUserRecord(id);
    if (!deleted) {
      return NextResponse.json({ error: "用户不存在。" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/users] DELETE failed", error);
    return NextResponse.json({ error: "删除用户失败，请稍后再试。" }, { status: 500 });
  }
}
