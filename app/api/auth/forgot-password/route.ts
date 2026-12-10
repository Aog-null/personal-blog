import { NextResponse } from "next/server";
import { issueAuthToken } from "@/lib/auth-tokens";
import { getUserByEmailWithPassword } from "@/lib/data/repository";
import { isEmailConfigured, sendPasswordResetEmail } from "@/lib/email";
import { isValidEmail, normalizeEmail } from "@/lib/user-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isEmailConfigured()) {
    return NextResponse.json(
      {
        error: "当前未配置邮件服务，无法发送重置邮件。请联系管理员重置密码。",
        code: "EMAIL_NOT_CONFIGURED",
      },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = normalizeEmail(body?.email);
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "请输入有效的邮箱地址。" }, { status: 400 });
  }

  try {
    const user = await getUserByEmailWithPassword(email);
    if (user && user.status === "active") {
      const token = await issueAuthToken(user.id, "reset_password");
      await sendPasswordResetEmail(user, token);
    }
  } catch (error) {
    console.error("[api/auth/forgot-password] failed", error);
  }

  // 无论邮箱是否存在都返回成功，避免被用来探测已注册账号。
  return NextResponse.json({ ok: true });
}
