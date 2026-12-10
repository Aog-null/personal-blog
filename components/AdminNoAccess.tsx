import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";
import type { User } from "@/lib/types";

export function AdminNoAccess({ user }: { user: User }) {
  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>暂无后台权限</h1>
          <p className="admin-hint">
            当前账号的角色是「成员」，只能修改自己的密码，不能管理文章与留言。
          </p>
        </div>
      </div>

      <AdminNav user={user} />

      <div className="admin-card">
        <h2>需要管理员开通</h2>
        <p className="admin-hint">
          请联系管理员在「用户管理」中把你的角色调整为编辑或管理员，之后就能管理内容了。
        </p>
        <div className="admin-form-actions">
          <Link className="btn" href="/admin/account">
            我的账号
          </Link>
          <Link className="btn btn-ghost" href="/">
            返回站点
          </Link>
        </div>
      </div>
    </div>
  );
}
