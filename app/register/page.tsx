import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/RegisterForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "注册账号",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/admin");

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Register</p>
          <h1>注册账号</h1>
          <p className="admin-hint">
            设置自己的账号和密码即可注册，无需邮箱验证。账号默认为成员角色，暂无后台权限，需要管理员开通。
          </p>
        </div>
      </div>

      <RegisterForm />
    </div>
  );
}
