import type { PostInput, PostStatus } from "./types";

interface ParseOptions {
  fallbackSlug: string;
  fallbackPublishedAt: string;
}

export type ParsePostResult =
  | { ok: true; value: PostInput }
  | { ok: false; error: string };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function deriveExcerpt(content: string): string {
  const flat = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/[#>*`_[\]()!-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > 80 ? `${flat.slice(0, 80)}…` : flat;
}

function normalizeTags(value: unknown): string[] {
  const source = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,，]/)
      : [];

  const tags: string[] = [];
  for (const item of source) {
    if (typeof item !== "string") continue;
    const tag = item.trim().replace(/^#/, "");
    if (tag && !tags.includes(tag)) tags.push(tag);
  }
  return tags.slice(0, 8);
}

export function parsePostInput(raw: unknown, options: ParseOptions): ParsePostResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "请求内容格式不正确。" };
  }

  const body = raw as Record<string, unknown>;

  const title = asString(body.title);
  if (!title) return { ok: false, error: "请填写文章标题。" };
  if (title.length > 120) return { ok: false, error: "标题不能超过 120 个字符。" };

  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) return { ok: false, error: "文章正文不能为空。" };

  const category = asString(body.category) || "随笔";
  if (category.length > 20) return { ok: false, error: "分类不能超过 20 个字符。" };

  const tags = normalizeTags(body.tags);
  if (tags.some((tag) => tag.length > 20)) {
    return { ok: false, error: "单个标签不能超过 20 个字符。" };
  }

  const status: PostStatus = body.status === "draft" ? "draft" : "published";

  const slugInput = asString(body.slug).toLowerCase();
  const slug = slugInput || options.fallbackSlug;
  if (slug.length > 80 || !SLUG_PATTERN.test(slug)) {
    return {
      ok: false,
      error: "Slug 只能包含小写字母、数字和连字符，例如 my-first-post。",
    };
  }

  const publishedAtInput = asString(body.publishedAt);
  let publishedAt = options.fallbackPublishedAt;
  if (publishedAtInput) {
    const parsedDate = new Date(publishedAtInput);
    if (Number.isNaN(parsedDate.getTime())) {
      return { ok: false, error: "发布日期格式不正确。" };
    }
    publishedAt = parsedDate.toISOString();
  }

  const excerptInput = asString(body.excerpt);
  const excerpt =
    excerptInput.length > 200
      ? `${excerptInput.slice(0, 200)}…`
      : excerptInput || deriveExcerpt(content);

  return {
    ok: true,
    value: {
      title,
      slug,
      excerpt,
      content,
      category,
      tags,
      status,
      publishedAt,
    },
  };
}
