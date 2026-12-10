import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE, createSessionToken } from "@/lib/auth";
import { getUserByEmailWithPassword } from "@/lib/data/repository";
import { verifyPassword } from "@/lib/password";
import { isValidEmail, normalizeEmail } from "@/lib/user-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { email?: unknown; password?: unknown }
    | null;

  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!isValidEmail(email) || !password) {
    return NextResponse.json({ error: "请填写有效的邮箱和密码。" }, { status: 400 });
  }

  try {
    const user = await getUserByEmailWithPassword(email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "邮箱或密码不正确。" }, { status: 401 });
    }

    if (user.status === "pending") {
      return NextResponse.json(
        { error: "邮箱尚未验证，请先查收验证邮件，或联系管理员启用账号。" },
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
        email: user.email,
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
