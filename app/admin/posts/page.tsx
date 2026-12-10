import type { Metadata } from "next";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminNav } from "@/components/AdminNav";
import { AdminNoAccess } from "@/components/AdminNoAccess";
import { AdminPosts } from "@/components/AdminPosts";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { getAllPosts } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "文章管理",
  robots: { index: false, follow: false },
};

export default async function AdminPostsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>文章管理</h1>
            <p className="admin-hint">
              请使用邮箱和密码登录。本地默认管理员账号：admin@example.com / admin123。
            </p>
          </div>
        </div>
        <AdminLogin />
      </div>
    );
  }

  if (!hasRole(user, ["admin", "editor"])) {
    return <AdminNoAccess user={user} />;
  }

  const posts = await getAllPosts();

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>文章管理</h1>
          <p className="admin-hint">新建、编辑或删除文章；草稿不会出现在前台页面。</p>
        </div>
      </div>
      <AdminNav user={user} />
      <AdminPosts initialPosts={posts} />
    </div>
  );
}
