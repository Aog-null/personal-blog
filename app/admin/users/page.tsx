import type { Metadata } from "next";
import Link from "next/link";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminNav } from "@/components/AdminNav";
import { AdminNoAccess } from "@/components/AdminNoAccess";
import { AdminUsers } from "@/components/AdminUsers";
import { getCurrentUser } from "@/lib/auth";
import { getAllUsers } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "用户管理",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>用户管理</h1>
            <p className="admin-hint">
              请使用邮箱和密码登录。本地默认管理员账号：admin@example.com / admin123。
            </p>
          </div>
        </div>
        <AdminLogin />
      </div>
    );
  }

  if (user.role === "member") {
    return <AdminNoAccess user={user} />;
  }

  if (user.role !== "admin") {
    return (
      <div className="container admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>用户管理</h1>
            <p className="admin-hint">只有管理员可以查看和管理账号。</p>
          </div>
        </div>
        <AdminNav user={user} />
        <div className="admin-empty" style={{ marginTop: 28 }}>
          当前登录角色为「编辑」，没有用户管理权限。可以继续管理文章和留言。
          <br />
          <Link href="/admin/posts" className="section-link" style={{ marginTop: 14 }}>
            去文章管理 <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    );
  }

  const users = await getAllUsers();

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>用户管理</h1>
          <p className="admin-hint">
            共 {users.length} 个账号。为其他人创建账号后，对方即可使用邮箱和密码登录后台。
          </p>
        </div>
      </div>

      <AdminNav user={user} />
      <AdminUsers initialUsers={users} currentUserId={user.id} />
    </div>
  );
}
