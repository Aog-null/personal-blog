import { NextResponse } from "next/server";
import { issueAuthToken } from "@/lib/auth-tokens";
import { createUserRecord, deleteUserRecord } from "@/lib/data/repository";
import { isEmailConfigured, sendVerificationEmail } from "@/lib/email";
import { hashPassword } from "@/lib/password";
import { isValidEmail, isValidPassword, normalizeEmail } from "@/lib/user-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "请求内容格式不正确。" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || name.length > 20) {
    return NextResponse.json({ error: "显示名称需要 1-20 个字符。" }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "请输入有效的邮箱地址。" }, { status: 400 });
  }
  if (!isValidPassword(password)) {
    return NextResponse.json({ error: "密码长度需要在 8-72 个字符之间。" }, { status: 400 });
  }

  const requiresVerification = isEmailConfigured();

  try {
    const user = await createUserRecord({
      email,
      name,
      role: "member",
      status: requiresVerification ? "pending" : "active",
      passwordHash: hashPassword(password),
    });

    if (requiresVerification) {
      try {
        const token = await issueAuthToken(user.id, "verify_email");
        await sendVerificationEmail(user, token);
      } catch (sendError) {
        console.error("[api/auth/register] send verification failed", sendError);
        await deleteUserRecord(user.id).catch(() => undefined);
        return NextResponse.json(
          { error: "验证邮件发送失败，请稍后再试。" },
          { status: 502 },
        );
      }
    }

    return NextResponse.json({ ok: true, requiresVerification }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_TAKEN") {
      return NextResponse.json({ error: "这个邮箱已经被注册了。" }, { status: 409 });
    }
    console.error("[api/auth/register] failed", error);
    return NextResponse.json({ error: "注册失败，请稍后再试。" }, { status: 500 });
  }
}
