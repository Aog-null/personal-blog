"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { User } from "@/lib/types";

export function AdminNav({ user }: { user: User }) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <div className="admin-nav">
      {user.role !== "member" && (
        <>
          <Link href="/admin" className={pathname === "/admin" ? "is-active" : ""}>
            留言管理
          </Link>
          <Link
            href="/admin/posts"
            className={pathname.startsWith("/admin/posts") ? "is-active" : ""}
          >
            文章管理
          </Link>
        </>
      )}
      {user.role === "admin" && (
        <>
          <Link
            href="/admin/gallery"
            className={pathname.startsWith("/admin/gallery") ? "is-active" : ""}
          >
            相册管理
          </Link>
          <Link
            href="/admin/users"
            className={pathname.startsWith("/admin/users") ? "is-active" : ""}
          >
            用户管理
          </Link>
        </>
      )}
      <Link
        href="/admin/account"
        className={`admin-nav-user${pathname === "/admin/account" ? " is-active" : ""}`}
      >
        {user.name} ·{" "}
        {user.role === "admin" ? "管理员" : user.role === "editor" ? "编辑" : "成员"}
      </Link>
      <Link href="/" className="admin-nav-site">
        返回站点 ↗
      </Link>
      <button type="button" className="admin-nav-logout" onClick={handleLogout}>
        退出登录
      </button>
    </div>
  );
}
