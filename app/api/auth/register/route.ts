import { NextResponse } from "next/server";
import { createUserRecord } from "@/lib/data/repository";
import { hashPassword } from "@/lib/password";
import { isValidPassword, isValidUsername, normalizeUsername } from "@/lib/user-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "请求内容格式不正确。" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const username = normalizeUsername(body.username);
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || name.length > 20) {
    return NextResponse.json({ error: "显示名称需要 1-20 个字符。" }, { status: 400 });
  }
  if (!isValidUsername(username)) {
    return NextResponse.json(
      { error: "账号需要 3-20 位字母、数字、下划线或短横线。" },
      { status: 400 },
    );
  }
  if (!isValidPassword(password)) {
    return NextResponse.json({ error: "密码长度需要在 8-72 个字符之间。" }, { status: 400 });
  }

  try {
    const user = await createUserRecord({
      username,
      name,
      role: "member",
      status: "active",
      passwordHash: hashPassword(password),
    });

    return NextResponse.json({ ok: true, username: user.username }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "USERNAME_TAKEN") {
      return NextResponse.json({ error: "这个账号已经被注册了。" }, { status: 409 });
    }
    console.error("[api/auth/register] failed", error);
    return NextResponse.json({ error: "注册失败，请稍后再试。" }, { status: 500 });
  }
}
