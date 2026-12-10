"use client";

import Link from "next/link";
import { useState } from "react";
import type { Post } from "@/lib/types";
import { formatDate, readingMinutes } from "@/lib/utils";

export function AdminPosts({ initialPosts }: { initialPosts: Post[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleDelete(post: Post) {
    const confirmed = window.confirm(`确定删除《${post.title}》吗？删除后无法恢复。`);
    if (!confirmed) return;

    setError("");
    setBusyId(post.id);

    try {
      const response = await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "删除失败。");
      setPosts((previous) => previous.filter((item) => item.id !== post.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "删除失败，请稍后再试。");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="admin-toolbar">
        <p className="admin-hint" style={{ margin: 0 }}>
          共 {posts.length} 篇文章 ·{" "}
          {posts.filter((post) => post.status === "draft").length} 篇草稿
        </p>
        <Link href="/admin/posts/new" className="btn">
          写新文章 <span aria-hidden>→</span>
        </Link>
      </div>

      {error && (
        <p className="form-status is-error" role="alert">
          {error}
        </p>
      )}

      {posts.length === 0 ? (
        <div className="admin-empty">还没有文章，写下第一篇吧。</div>
      ) : (
        <div className="admin-list">
          {posts.map((post) => (
            <article key={post.id} className="admin-post-row">
              <div className="admin-post-main">
                <div className="admin-item-head" style={{ marginBottom: 6 }}>
                  <span className={`badge is-${post.status}`}>
                    {post.status === "published" ? "已发布" : "草稿"}
                  </span>
                  <span className="admin-item-name">{post.title}</span>
                </div>
                <p className="admin-post-meta">
                  {post.category} · {formatDate(post.publishedAt)} ·{" "}
                  {readingMinutes(post.content)} 分钟阅读 · /{post.slug}
                </p>
                <p className="admin-item-body">{post.excerpt}</p>
              </div>

              <div className="admin-post-actions">
                {post.status === "published" && (
                  <Link
                    href={`/posts/${post.slug}`}
                    className="mini-btn"
                    target="_blank"
                    rel="noreferrer"
                  >
                    查看
                  </Link>
                )}
                <Link href={`/admin/posts/${post.id}`} className="mini-btn">
                  编辑
                </Link>
                <button
                  type="button"
                  className="mini-btn is-danger"
                  disabled={busyId === post.id}
                  onClick={() => handleDelete(post)}
                >
                  删除
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
