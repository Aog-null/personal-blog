"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { GalleryGroup, GalleryImage } from "@/lib/types";

interface GroupFormProps {
  group?: GalleryGroup;
  nextSortOrder: number;
  onDone: () => void;
}

function GroupForm({ group, nextSortOrder, onDone }: GroupFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(group?.title ?? "");
  const [slug, setSlug] = useState(group?.slug ?? "");
  const [description, setDescription] = useState(group?.description ?? "");
  const [sortOrder, setSortOrder] = useState(String(group?.sortOrder ?? nextSortOrder));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        group ? `/api/admin/gallery/groups/${group.id}` : "/api/admin/gallery/groups",
        {
          method: group ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, slug, description, sortOrder }),
        },
      );
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "保存失败，请稍后再试。");

      router.refresh();
      onDone();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "保存失败，请稍后再试。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="gallery-form" onSubmit={handleSubmit}>
      <div className="editor-row">
        <div className="form-field">
          <label htmlFor={`group-title-${group?.id ?? "new"}`}>分组名称</label>
          <input
            id={`group-title-${group?.id ?? "new"}`}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="例如：校园秋色"
            maxLength={40}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor={`group-slug-${group?.id ?? "new"}`}>Slug</label>
          <input
            id={`group-slug-${group?.id ?? "new"}`}
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="留空自动生成"
          />
        </div>

        <div className="form-field">
          <label htmlFor={`group-sort-${group?.id ?? "new"}`}>排序</label>
          <input
            id={`group-sort-${group?.id ?? "new"}`}
            type="number"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            min={0}
            max={999}
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor={`group-desc-${group?.id ?? "new"}`}>简介</label>
        <input
          id={`group-desc-${group?.id ?? "new"}`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="一句话介绍这个分组"
          maxLength={120}
        />
      </div>

      {error && (
        <p className="form-status is-error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-form-actions">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "保存中…" : group ? "保存分组" : "创建分组"}
        </button>
        {group && (
          <button type="button" className="btn btn-ghost" onClick={onDone} disabled={saving}>
            取消
          </button>
        )}
      </div>
    </form>
  );
}

interface ImageFormProps {
  groupId: string;
  image?: GalleryImage;
  nextSortOrder: number;
  onDone: () => void;
}

function ImageForm({ groupId, image, nextSortOrder, onDone }: ImageFormProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState(image?.caption ?? "");
  const [alt, setAlt] = useState(image?.alt ?? "");
  const [sortOrder, setSortOrder] = useState(String(image?.sortOrder ?? nextSortOrder));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      let url = image?.url ?? "";

      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadResponse = await fetch("/api/admin/gallery/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = (await uploadResponse.json().catch(() => ({}))) as {
          url?: string;
          error?: string;
        };
        if (!uploadResponse.ok || !uploadData.url) {
          throw new Error(uploadData.error ?? "上传失败，请稍后再试。");
        }
        url = uploadData.url;
      }

      if (!url) throw new Error("请选择一张图片。");

      const response = await fetch(
        image ? `/api/admin/gallery/images/${image.id}` : "/api/admin/gallery/images",
        {
          method: image ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupId, url, caption, alt, sortOrder }),
        },
      );
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "保存失败，请稍后再试。");

      router.refresh();
      onDone();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "保存失败，请稍后再试。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="gallery-form" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor={`image-file-${image?.id ?? groupId}`}>
          {image ? "替换图片（不选则保留原图）" : "选择图片"}
        </label>
        <input
          id={`image-file-${image?.id ?? groupId}`}
          type="file"
          accept="image/*"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </div>

      <div className="editor-row">
        <div className="form-field">
          <label htmlFor={`image-caption-${image?.id ?? groupId}`}>描述</label>
          <input
            id={`image-caption-${image?.id ?? groupId}`}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="例如：湖上的黑天鹅"
            maxLength={60}
          />
        </div>

        <div className="form-field">
          <label htmlFor={`image-sort-${image?.id ?? groupId}`}>排序</label>
          <input
            id={`image-sort-${image?.id ?? groupId}`}
            type="number"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            min={0}
            max={999}
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor={`image-alt-${image?.id ?? groupId}`}>替代文字</label>
        <input
          id={`image-alt-${image?.id ?? groupId}`}
          value={alt}
          onChange={(event) => setAlt(event.target.value)}
          placeholder="给读屏软件的描述，留空则使用上面的描述"
          maxLength={120}
        />
      </div>

      {error && (
        <p className="form-status is-error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-form-actions">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "保存中…" : image ? "保存照片" : "添加照片"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onDone} disabled={saving}>
          取消
        </button>
      </div>
    </form>
  );
}

export function AdminGallery({ groups }: { groups: GalleryGroup[] }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [imageForm, setImageForm] = useState<{ groupId: string; imageId?: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const totalImages = groups.reduce((total, group) => total + group.images.length, 0);
  const nextGroupSort = Math.max(0, ...groups.map((group) => group.sortOrder ?? 0)) + 1;

  async function handleDeleteGroup(group: GalleryGroup) {
    const confirmed = window.confirm(
      `确定删除分组「${group.title}」吗？分组里的 ${group.images.length} 张照片记录也会一并删除。`,
    );
    if (!confirmed) return;

    setBusyId(group.id);
    setError("");

    try {
      const response = await fetch(`/api/admin/gallery/groups/${group.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "删除失败。");
      router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "删除失败，请稍后再试。");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteImage(image: GalleryImage) {
    const confirmed = window.confirm(`确定删除照片「${image.caption || image.url}」吗？`);
    if (!confirmed) return;

    setBusyId(image.id);
    setError("");

    try {
      const response = await fetch(`/api/admin/gallery/images/${image.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "删除失败。");
      router.refresh();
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
          共 {groups.length} 个分组 · {totalImages} 张照片，单张图片不超过 5MB。
        </p>
        <button type="button" className="btn" onClick={() => setCreating((value) => !value)}>
          {creating ? "收起" : "新建分组"}
        </button>
      </div>

      {error && (
        <p className="form-status is-error" role="alert">
          {error}
        </p>
      )}

      {creating && (
        <div className="admin-card">
          <h2>新建分组</h2>
          <GroupForm nextSortOrder={nextGroupSort} onDone={() => setCreating(false)} />
        </div>
      )}

      {groups.length === 0 && <div className="admin-empty">还没有相册分组。</div>}

      {groups.map((group) => (
        <section className="admin-card gallery-group-card" key={group.id}>
          <div className="admin-toolbar">
            <div>
              <div className="admin-item-head">
                <span className="admin-item-name">{group.title}</span>
                <span className="badge is-published">/{group.slug}</span>
              </div>
              <p className="admin-hint" style={{ margin: "6px 0 0" }}>
                {group.description || "暂无简介"} · 排序 {group.sortOrder ?? 0} ·{" "}
                {group.images.length} 张照片
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="mini-btn"
                onClick={() =>
                  setEditingGroupId(editingGroupId === group.id ? null : group.id)
                }
              >
                {editingGroupId === group.id ? "收起编辑" : "编辑分组"}
              </button>
              <button
                type="button"
                className="mini-btn is-danger"
                disabled={busyId === group.id}
                onClick={() => handleDeleteGroup(group)}
              >
                删除分组
              </button>
            </div>
          </div>

          {editingGroupId === group.id && (
            <GroupForm
              group={group}
              nextSortOrder={group.sortOrder ?? nextGroupSort}
              onDone={() => setEditingGroupId(null)}
            />
          )}

          <div className="gallery-admin-grid">
            {group.images.map((image) => (
              <figure className="gallery-admin-item" key={image.id}>
                <img src={image.url} alt={image.alt} loading="lazy" />
                <figcaption className="gallery-admin-item-body">
                  {image.caption || "（暂无描述）"}
                </figcaption>
                <div className="gallery-admin-item-actions">
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => setImageForm({ groupId: group.id, imageId: image.id })}
                  >
                    编辑
                  </button>
                  <button
                    type="button"
                    className="mini-btn is-danger"
                    disabled={busyId === image.id}
                    onClick={() => handleDeleteImage(image)}
                  >
                    删除
                  </button>
                </div>
              </figure>
            ))}
          </div>

          {group.images.length === 0 && (
            <p className="admin-hint">这个分组还没有照片，点下面的按钮添加。</p>
          )}

          {imageForm?.groupId === group.id ? (
            <ImageForm
              key={imageForm.imageId ?? "new"}
              groupId={group.id}
              image={group.images.find((item) => item.id === imageForm.imageId)}
              nextSortOrder={group.images.length + 1}
              onDone={() => setImageForm(null)}
            />
          ) : (
            <button
              type="button"
              className="mini-btn"
              onClick={() => setImageForm({ groupId: group.id })}
            >
              + 添加照片
            </button>
          )}
        </section>
      ))}
    </div>
  );
}
