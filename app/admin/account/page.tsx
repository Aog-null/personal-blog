import type { Metadata } from "next";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminNav } from "@/components/AdminNav";
import { ChangePasswordForm } from "@/components/ChangePasswordForm";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "我的账号",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>我的账号</h1>
            <p className="admin-hint">
              请使用邮箱和密码登录。本地默认管理员账号：admin@example.com / admin123。
            </p>
          </div>
        </div>
        <AdminLogin />
      </div>
    );
  }

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>我的账号</h1>
          <p className="admin-hint">查看当前登录信息，并修改自己的登录密码。</p>
        </div>
      </div>

      <AdminNav user={user} />

      <div className="account-grid">
        <div className="admin-card account-card">
          <h2>账号信息</h2>
          <div className="account-info">
            <div>
              <span>显示名称</span>
              <strong>{user.name}</strong>
            </div>
            <div>
              <span>账号</span>
              <strong>{user.username ? `@${user.username}` : user.email}</strong>
            </div>
            {user.username && user.email && (
              <div>
                <span>邮箱</span>
                <strong>{user.email}</strong>
              </div>
            )}
            <div>
              <span>角色</span>
              <strong>
                {user.role === "admin"
                  ? "管理员"
                  : user.role === "editor"
                    ? "编辑"
                    : "成员（暂无后台权限）"}
              </strong>
            </div>
            <div>
              <span>加入时间</span>
              <strong>{formatDate(user.createdAt)}</strong>
            </div>
          </div>
        </div>

        <ChangePasswordForm />
      </div>
    </div>
  );
}
