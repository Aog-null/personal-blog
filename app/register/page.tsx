import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/RegisterForm";
import { getCurrentUser } from "@/lib/auth";
import { isEmailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "注册账号",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/admin");

  const emailEnabled = isEmailConfigured();

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Register</p>
          <h1>注册账号</h1>
          <p className="admin-hint">
            {emailEnabled
              ? "填写信息后，我们会发送一封验证邮件，点击邮件中的链接即可启用账号。注册后默认为成员角色，需要管理员开通后台权限。"
              : "当前未配置邮件服务，注册后可直接登录。账号默认为成员角色，暂无后台权限，需要管理员开通。"}
          </p>
        </div>
      </div>

      <RegisterForm emailEnabled={emailEnabled} />
    </div>
  );
}
