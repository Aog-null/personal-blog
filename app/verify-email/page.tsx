import type { Metadata } from "next";
import Link from "next/link";
import { verifyEmailToken } from "@/lib/auth-tokens";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "验证邮箱",
  robots: { index: false, follow: false },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  let result: "ok" | "invalid" | "disabled" = "invalid";
  try {
    result = await verifyEmailToken(token);
  } catch (error) {
    console.error("[verify-email] failed", error);
  }

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Verify</p>
          <h1>邮箱验证</h1>
          <p className="admin-hint">验证通过后账号即可登录。</p>
        </div>
      </div>

      <div className="admin-card">
        {result === "ok" ? (
          <>
            <h2>验证成功</h2>
            <p className="admin-hint">邮箱已验证，账号已启用，现在可以登录了。</p>
            <div className="admin-form-actions">
              <Link className="btn" href="/admin">
                前往登录
              </Link>
            </div>
          </>
        ) : result === "disabled" ? (
          <>
            <h2>账号已被停用</h2>
            <p className="admin-hint">该账号目前处于停用状态，请联系管理员处理。</p>
            <div className="admin-form-actions">
              <Link className="btn" href="/admin">
                返回登录
              </Link>
            </div>
          </>
        ) : (
          <>
            <h2>验证链接无效</h2>
            <p className="admin-hint">
              链接可能已经使用过或已过期。可以重新注册，或联系管理员启用账号。
            </p>
            <div className="admin-form-actions">
              <Link className="btn" href="/register">
                重新注册
              </Link>
              <Link className="btn btn-ghost" href="/admin">
                返回登录
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
