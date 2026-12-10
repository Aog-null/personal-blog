import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE, createSessionToken } from "@/lib/auth";
import {
  getUserByEmailWithPassword,
  getUserByUsernameWithPassword,
} from "@/lib/data/repository";
import { verifyPassword } from "@/lib/password";
import { normalizeAccount } from "@/lib/user-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { account?: unknown; email?: unknown; password?: unknown }
    | null;

  const account = normalizeAccount(body?.account ?? body?.email);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!account || !password) {
    return NextResponse.json({ error: "请填写账号和密码。" }, { status: 400 });
  }

  try {
    const user = account.includes("@")
      ? await getUserByEmailWithPassword(account)
      : await getUserByUsernameWithPassword(account);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "账号或密码不正确。" }, { status: 401 });
    }

    if (user.status === "pending") {
      return NextResponse.json(
        { error: "账号尚未启用，请联系管理员。" },
        { status: 403 },
      );
    }

    if (user.status !== "active") {
      return NextResponse.json(
        { error: "该账号已被停用，请联系管理员。" },
        { status: 403 },
      );
    }

    const response = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
      },
    });

    response.cookies.set(SESSION_COOKIE, createSessionToken(user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("[api/admin/login] failed", error);
    return NextResponse.json({ error: "登录失败，请稍后再试。" }, { status: 500 });
  }
}
