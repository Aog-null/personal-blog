"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Markdown } from "@/components/Markdown";
import type { Post, PostStatus } from "@/lib/types";

interface PostEditorProps {
  post?: Post;
  categories: string[];
}

export function PostEditor({ post, categories }: PostEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [category, setCategory] = useState(post?.category ?? "随笔");
  const [tags, setTags] = useState(post?.tags.join(", ") ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [status, setStatus] = useState<PostStatus>(post?.status ?? "published");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || deleting) return;

    if (!title.trim()) {
      setError("请填写文章标题。");
      return;
    }
    if (!content.trim()) {
      setError("文章正文不能为空。");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      title,
      slug: slug.trim(),
      excerpt,
      content,
      category,
      tags: tags
        .split(/[,，]/)
        .map((tag) => tag.trim())
        .filter(Boolean),
      status,
      publishedAt: post?.publishedAt,
    };

    try {
      const response = await fetch(
        post ? `/api/admin/posts/${post.id}` : "/api/admin/posts",
        {
          method: post ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) throw new Error(data.error ?? "保存失败，请稍后再试。");

      router.push("/admin/posts");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "保存失败，请稍后再试。");
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!post) return;
    const confirmed = window.confirm(`确定删除《${post.title}》吗？删除后无法恢复。`);
    if (!confirmed) return;

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "删除失败。");

      router.push("/admin/posts");
      router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "删除失败，请稍后再试。");
      setDeleting(false);
    }
  }

  return (
    <form className="editor-grid editor-form" onSubmit={handleSubmit}>
      <div className="editor-main">
        <div className="editor-card">
          <div className="form-field">
            <label htmlFor="post-title">标题</label>
            <input
              id="post-title"
              className="editor-control"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="给这篇文章起个名字"
              maxLength={120}
              required
            />
          </div>

          <div className="editor-row">
            <div className="form-field">
              <label htmlFor="post-slug">Slug</label>
              <input
                id="post-slug"
                className="editor-control"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="留空自动生成"
              />
              <span className="field-hint">小写字母、数字与连字符，用于文章地址。</span>
            </div>

            <div className="form-field">
              <label htmlFor="post-category">分类</label>
              <input
                id="post-category"
                className="editor-control"
                list="post-category-options"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="随笔"
                maxLength={20}
              />
              <datalist id="post-category-options">
                {categories.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="editor-row">
            <div className="form-field">
              <label htmlFor="post-tags">标签</label>
              <input
                id="post-tags"
                className="editor-control"
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="用逗号分隔，例如：山野, 随笔"
              />
            </div>

            <div className="form-field">
              <label htmlFor="post-status">状态</label>
              <select
                id="post-status"
                className="editor-control"
                value={status}
                onChange={(event) => setStatus(event.target.value as PostStatus)}
              >
                <option value="published">已发布</option>
                <option value="draft">草稿（不在前台展示）</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="post-excerpt">摘要</label>
            <textarea
              id="post-excerpt"
              className="editor-control"
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              placeholder="留空会根据正文自动截取"
              maxLength={200}
              rows={3}
            />
          </div>

          <div className="form-field">
            <label htmlFor="post-content">正文（Markdown）</label>
            <textarea
              id="post-content"
              className="editor-control editor-content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={"从这里开始写。\n\n支持 ## 标题、**加粗**、> 引用、代码块和表格。"}
              required
            />
          </div>
        </div>

        {error && (
          <p className="form-status is-error" role="alert">
            {error}
          </p>
        )}

        <div className="editor-actions">
          <button type="submit" className="btn" disabled={saving || deleting}>
            {saving ? "保存中…" : post ? "保存修改" : "创建文章"}
          </button>
          <Link href="/admin/posts" className="btn btn-ghost">
            取消
          </Link>
          {post && (
            <button
              type="button"
              className="mini-btn is-danger editor-delete"
              onClick={handleDelete}
              disabled={saving || deleting}
            >
              {deleting ? "删除中…" : "删除文章"}
            </button>
          )}
        </div>
      </div>

      <aside className="editor-side">
        <div className="editor-card">
          <div className="editor-preview-head">
            <p className="eyebrow">Preview</p>
            <span className="field-hint">实时预览</span>
          </div>
          <div className="editor-preview">
            {content.trim() ? (
              <Markdown content={content} />
            ) : (
              <p className="empty-state">开始输入正文，这里会显示预览。</p>
            )}
          </div>
        </div>
      </aside>
    </form>
  );
}
