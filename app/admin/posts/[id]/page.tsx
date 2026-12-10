import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminNav } from "@/components/AdminNav";
import { AdminNoAccess } from "@/components/AdminNoAccess";
import { PostEditor } from "@/components/PostEditor";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { getAllPosts, getPostById } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "编辑文章",
  robots: { index: false, follow: false },
};

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>编辑文章</h1>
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

  const { id } = await params;
  const [post, posts] = await Promise.all([getPostById(id), getAllPosts()]);

  if (!post) notFound();

  const categories = Array.from(new Set(posts.map((item) => item.category)));

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin / Posts</p>
          <h1>编辑文章</h1>
          <p className="admin-hint">
            {post.status === "published" ? "正在编辑已发布文章" : "正在编辑草稿"}：
            {post.title}
          </p>
        </div>
        <Link href="/admin/posts" className="section-link">
          返回文章列表 <span aria-hidden>→</span>
        </Link>
      </div>
      <AdminNav user={user} />
      <PostEditor post={post} categories={categories} />
    </div>
  );
}
