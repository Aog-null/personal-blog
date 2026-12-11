export interface GalleryGroupPayload {
  slug: string;
  title: string;
  description: string;
  sortOrder: number;
}

export interface GalleryImagePayload {
  url: string;
  caption: string;
  alt: string;
  sortOrder: number;
}

function normalizeSlug(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function toSortOrder(value: unknown): number {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(999, Math.max(0, Math.trunc(number)));
}

export function parseGalleryGroupInput(
  body: unknown,
): { ok: true; value: GalleryGroupPayload } | { ok: false; error: string } {
  const data = (body ?? {}) as Record<string, unknown>;

  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title || title.length > 40) {
    return { ok: false, error: "分组标题需要 1-40 个字符。" };
  }

  const slug = normalizeSlug(data.slug) || `group-${Date.now().toString(36)}`;
  if (slug.length > 60) {
    return { ok: false, error: "分组 Slug 过长。" };
  }

  const description = typeof data.description === "string" ? data.description.trim() : "";
  if (description.length > 120) {
    return { ok: false, error: "分组简介不能超过 120 个字符。" };
  }

  return {
    ok: true,
    value: { slug, title, description, sortOrder: toSortOrder(data.sortOrder) },
  };
}

export function parseGalleryImageInput(
  body: unknown,
): { ok: true; value: GalleryImagePayload } | { ok: false; error: string } {
  const data = (body ?? {}) as Record<string, unknown>;

  const url = typeof data.url === "string" ? data.url.trim() : "";
  if (!url || (!url.startsWith("/") && !url.startsWith("http"))) {
    return { ok: false, error: "图片地址不正确，请重新上传。" };
  }

  const caption = typeof data.caption === "string" ? data.caption.trim() : "";
  if (caption.length > 60) {
    return { ok: false, error: "照片描述不能超过 60 个字符。" };
  }

  const alt = typeof data.alt === "string" ? data.alt.trim() : "";
  if (alt.length > 120) {
    return { ok: false, error: "替代文字不能超过 120 个字符。" };
  }

  return {
    ok: true,
    value: { url, caption, alt: alt || caption, sortOrder: toSortOrder(data.sortOrder) },
  };
}
