import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserByEmailWithPassword, updateUserRecord } from "@/lib/data/repository";
import { hashPassword, verifyPassword } from "@/lib/password";
import { isValidPassword } from "@/lib/user-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "未登录或登录已过期。" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as
    | { currentPassword?: unknown; newPassword?: unknown }
    | null;

  const currentPassword =
    typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

  if (!isValidPassword(newPassword)) {
    return NextResponse.json(
      { error: "新密码长度需要在 8-72 个字符之间。" },
      { status: 400 },
    );
  }

  try {
    const stored = await getUserByEmailWithPassword(currentUser.email);
    if (!stored || !verifyPassword(currentPassword, stored.passwordHash)) {
      return NextResponse.json({ error: "当前密码不正确。" }, { status: 400 });
    }

    await updateUserRecord(currentUser.id, { passwordHash: hashPassword(newPassword) });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/account/password] failed", error);
    return NextResponse.json({ error: "修改密码失败，请稍后再试。" }, { status: 500 });
  }
}
