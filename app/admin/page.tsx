import type { Metadata } from "next";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminNav } from "@/components/AdminNav";
import { AdminNoAccess } from "@/components/AdminNoAccess";
import { AdminPanel } from "@/components/AdminPanel";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { getAllMessages } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "留言管理",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>留言管理</h1>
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

  const messages = await getAllMessages();
  const pending = messages.filter((message) => message.status === "pending").length;

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>留言管理</h1>
          <p className="admin-hint">
            共 {messages.length} 条留言，其中 {pending} 条待审核。通过后会立即出现在首页留言板。
          </p>
        </div>
      </div>

      <AdminNav user={user} />
      <AdminPanel initialMessages={messages} />
    </div>
  );
}
