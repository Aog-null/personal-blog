import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";
import { validateResetToken } from "@/lib/auth-tokens";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "重置密码",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  let valid = false;
  try {
    valid = token ? await validateResetToken(token) : false;
  } catch (error) {
    console.error("[reset-password] validate failed", error);
  }

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Password</p>
          <h1>重置密码</h1>
          <p className="admin-hint">设置一个新的登录密码，重置链接只能使用一次。</p>
        </div>
      </div>

      {valid && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="admin-card">
          <h2>链接无效或已过期</h2>
          <p className="admin-hint">
            重置链接可能已经失效，请重新发起找回密码，或联系管理员重置。
          </p>
          <div className="admin-form-actions">
            <Link className="btn" href="/forgot-password">
              重新找回
            </Link>
            <Link className="btn btn-ghost" href="/admin">
              返回登录
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
