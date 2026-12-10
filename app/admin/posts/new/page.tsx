import type { Metadata } from "next";
import Link from "next/link";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminNav } from "@/components/AdminNav";
import { AdminNoAccess } from "@/components/AdminNoAccess";
import { PostEditor } from "@/components/PostEditor";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { getAllPosts } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "写新文章",
  robots: { index: false, follow: false },
};

export default async function NewPostPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>写新文章</h1>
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
  const categories = Array.from(new Set(posts.map((post) => post.category)));

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin / Posts</p>
          <h1>写新文章</h1>
          <p className="admin-hint">
            支持 Markdown，右侧会实时预览。发布后会立即出现在随笔列表。
          </p>
        </div>
        <Link href="/admin/posts" className="section-link">
          返回文章列表 <span aria-hidden>→</span>
        </Link>
      </div>
      <AdminNav user={user} />
      <PostEditor categories={categories} />
    </div>
  );
}
