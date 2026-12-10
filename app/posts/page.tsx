import type { Metadata } from "next";
import Link from "next/link";
import { PostList } from "@/components/PostList";
import { getPublishedPosts } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "随笔",
  description: "技术笔记、山野见闻与日常片段，按分类和标签归档，支持关键词搜索。",
};

interface PostsPageProps {
  searchParams: Promise<{ category?: string; tag?: string; q?: string }>;
}

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const params = await searchParams;
  const posts = await getPublishedPosts();

  const categories = Array.from(new Set(posts.map((post) => post.category)));
  const tags = Array.from(new Set(posts.flatMap((post) => post.tags)));

  const activeCategory = params.category?.trim() ?? "";
  const activeTag = params.tag?.trim() ?? "";
  const keyword = params.q?.trim() ?? "";
  const query = keyword.toLowerCase();

  const buildHref = (next: { category?: string; tag?: string }) => {
    const search = new URLSearchParams();
    if (next.category) search.set("category", next.category);
    if (next.tag) search.set("tag", next.tag);
    if (keyword) search.set("q", keyword);
    const queryString = search.toString();
    return queryString ? `/posts?${queryString}` : "/posts";
  };

  const filtered = posts.filter((post) => {
    const matchesCategory = !activeCategory || post.category === activeCategory;
    const matchesTag = !activeTag || post.tags.includes(activeTag);
    const haystack = [post.title, post.excerpt, post.content, post.category, ...post.tags]
      .join(" ")
      .toLowerCase();
    const matchesKeyword = !query || haystack.includes(query);
    return matchesCategory && matchesTag && matchesKeyword;
  });

  const hasFilter = Boolean(activeCategory || activeTag || keyword);

  return (
    <div className="container">
      <header className="page-hero">
        <p className="eyebrow">Archive</p>
        <h1>随笔归档</h1>
        <p className="page-desc">
          技术之外也写生活。共 {posts.length} 篇，按分类和标签整理，也可以直接搜索标题或正文。
        </p>
      </header>

      <form className="search-bar" action="/posts" method="get" role="search">
        {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
        {activeTag && <input type="hidden" name="tag" value={activeTag} />}
        <input
          className="search-input"
          type="search"
          name="q"
          defaultValue={keyword}
          placeholder="搜索标题、摘要、正文或标签…"
          aria-label="搜索文章"
        />
        <button type="submit" className="btn">
          搜索
        </button>
      </form>

      <section className="filters" aria-label="文章筛选">
        <div className="filter-row">
          <span className="filter-label">分类</span>
          <div className="chip-row">
            <Link
              href={buildHref({})}
              className={`chip${!activeCategory && !activeTag ? " is-active" : ""}`}
            >
              全部
            </Link>
            {categories.map((category) => (
              <Link
                key={category}
                href={buildHref({ category })}
                className={`chip${activeCategory === category ? " is-active" : ""}`}
              >
                {category}
              </Link>
            ))}
          </div>
        </div>

        <div className="filter-row">
          <span className="filter-label">标签</span>
          <div className="chip-row">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={buildHref({ tag })}
                className={`chip${activeTag === tag ? " is-active" : ""}`}
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>

        {hasFilter && (
          <div className="filter-summary">
            <span>
              当前筛选：
              {activeCategory ? `分类「${activeCategory}」` : ""}
              {activeCategory && (activeTag || keyword) ? " · " : ""}
              {activeTag ? `标签「#${activeTag}」` : ""}
              {activeTag && keyword ? " · " : ""}
              {keyword ? `关键词「${keyword}」` : ""} · 共 {filtered.length} 篇
            </span>
            <Link href="/posts" className="filter-clear">
              清除筛选
            </Link>
          </div>
        )}
      </section>

      <PostList posts={filtered} />
    </div>
  );
}
