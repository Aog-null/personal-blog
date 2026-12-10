import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";
import { isEmailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "找回密码",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  const emailEnabled = isEmailConfigured();

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Password</p>
          <h1>找回密码</h1>
          <p className="admin-hint">
            {emailEnabled
              ? "输入注册邮箱，我们会发送一封包含重置链接的邮件。"
              : "当前没有配置邮件服务，无法发送重置邮件。"}
          </p>
        </div>
      </div>

      {emailEnabled ? (
        <ForgotPasswordForm />
      ) : (
        <div className="admin-card">
          <h2>请联系管理员</h2>
          <p className="admin-hint">
            当前为本地或未配置邮件的模式。请让管理员在「用户管理」中为你重置密码；
            登录后也可以在「我的账号」里修改自己的密码。
          </p>
          <div className="admin-form-actions">
            <Link className="btn" href="/admin">
              返回登录
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
