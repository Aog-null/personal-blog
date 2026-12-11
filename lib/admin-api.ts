import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import type { User } from "@/lib/types";

/** 相册等内容的修改只允许管理员，其他角色一律拒绝。 */
export async function requireAdmin(): Promise<{ user: User } | { response: NextResponse }> {
  const user = await getCurrentUser();

  if (!user) {
    return { response: NextResponse.json({ error: "未登录或登录已过期。" }, { status: 401 }) };
  }
  if (user.role !== "admin") {
    return {
      response: NextResponse.json({ error: "只有管理员可以修改内容。" }, { status: 403 }),
    };
  }

  return { user };
}
