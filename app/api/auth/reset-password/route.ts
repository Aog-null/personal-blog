import { NextResponse } from "next/server";
import { consumeResetToken } from "@/lib/auth-tokens";
import { hashPassword } from "@/lib/password";
import { isValidPassword } from "@/lib/user-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { token?: unknown; password?: unknown }
    | null;

  const token = typeof body?.token === "string" ? body.token : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!isValidPassword(password)) {
    return NextResponse.json({ error: "密码长度需要在 8-72 个字符之间。" }, { status: 400 });
  }

  try {
    const result = await consumeResetToken(token, hashPassword(password));

    if (result === "invalid") {
      return NextResponse.json({ error: "重置链接无效或已过期。" }, { status: 400 });
    }
    if (result === "disabled") {
      return NextResponse.json(
        { error: "该账号已被停用，请联系管理员。" },
        { status: 403 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/auth/reset-password] failed", error);
    return NextResponse.json({ error: "重置密码失败，请稍后再试。" }, { status: 500 });
  }
}
