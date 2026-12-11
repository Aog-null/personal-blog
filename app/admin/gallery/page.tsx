import type { Metadata } from "next";
import Link from "next/link";
import { AdminGallery } from "@/components/AdminGallery";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminNav } from "@/components/AdminNav";
import { AdminNoAccess } from "@/components/AdminNoAccess";
import { getCurrentUser } from "@/lib/auth";
import { getGalleryGroups } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "相册管理",
  robots: { index: false, follow: false },
};

export default async function AdminGalleryPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>相册管理</h1>
            <p className="admin-hint">请先登录管理员账号。</p>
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
            <h1>相册管理</h1>
            <p className="admin-hint">只有管理员可以修改相册。</p>
          </div>
        </div>
        <AdminNav user={user} />
        <div className="admin-empty" style={{ marginTop: 28 }}>
          当前登录角色为「编辑」，没有相册管理权限。
          <br />
          <Link href="/admin/posts" className="section-link" style={{ marginTop: 14 }}>
            去文章管理 <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    );
  }

  const groups = await getGalleryGroups();

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>相册管理</h1>
          <p className="admin-hint">
            新建分组、上传照片、修改描述与排序。照片会保存到 Supabase Storage，单张不超过 5MB。
          </p>
        </div>
        <Link href="/gallery" className="section-link" target="_blank" rel="noreferrer">
          查看相册页 <span aria-hidden>→</span>
        </Link>
      </div>

      <AdminNav user={user} />
      <AdminGallery groups={groups} />
    </div>
  );
}
