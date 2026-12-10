import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createUserRecord, getAllUsers } from "@/lib/data/repository";
import { hashPassword } from "@/lib/password";
import {
  isValidEmail,
  isValidPassword,
  normalizeEmail,
  normalizeRole,
} from "@/lib/user-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, error: NextResponse.json({ error: "未登录或登录已过期。" }, { status: 401 }) };
  }
  if (user.role !== "admin") {
    return { user: null, error: NextResponse.json({ error: "只有管理员可以管理用户。" }, { status: 403 }) };
  }
  return { user, error: null };
}

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  try {
    return NextResponse.json({ users: await getAllUsers() });
  } catch (error) {
    console.error("[api/admin/users] GET failed", error);
    return NextResponse.json({ error: "读取用户失败，请稍后再试。" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "请求内容格式不正确。" }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role = normalizeRole(body.role);
  if (!name || name.length > 20) {
    return NextResponse.json({ error: "姓名需要 1-20 个字符。" }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "请输入有效的邮箱地址。" }, { status: 400 });
  }
  if (!isValidPassword(password)) {
    return NextResponse.json({ error: "密码长度需要在 8-72 个字符之间。" }, { status: 400 });
  }

  try {
    const user = await createUserRecord({
      email,
      name,
      role,
      passwordHash: hashPassword(password),
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_TAKEN") {
      return NextResponse.json({ error: "这个邮箱已经被注册了。" }, { status: 409 });
    }
    console.error("[api/admin/users] POST failed", error);
    return NextResponse.json({ error: "创建用户失败，请稍后再试。" }, { status: 500 });
  }
}
