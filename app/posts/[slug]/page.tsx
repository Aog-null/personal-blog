import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleToc } from "@/components/ArticleToc";
import { Markdown } from "@/components/Markdown";
import { ReadingProgress } from "@/components/ReadingProgress";
import { getPostBySlug, getPublishedPosts } from "@/lib/data/repository";
import { site } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";
import { extractToc } from "@/lib/toc";
import { formatDate, readingMinutes } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) return { title: "文章未找到" };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/posts/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `/posts/${post.slug}`,
      publishedTime: post.publishedAt,
      authors: [site.owner],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getPostBySlug(slug), getPublishedPosts()]);

  if (!post) notFound();

  const index = posts.findIndex((item) => item.slug === slug);
  const newer = index > 0 ? posts[index - 1] : null;
  const older = index >= 0 && index < posts.length - 1 ? posts[index + 1] : null;
  const toc = extractToc(post.content);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    articleSection: post.category,
    keywords: post.tags.join(", "),
    author: { "@type": "Person", name: site.owner },
    publisher: { "@type": "Person", name: site.owner },
    mainEntityOfPage: `${getSiteUrl()}/posts/${post.slug}`,
  };

  return (
    <>
      <ReadingProgress />
      <article className="container">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <header className="article-header">
          <Link href="/posts" className="back-link">
            ← 返回随笔
          </Link>
          <h1 className="article-title">{post.title}</h1>
          <div className="article-meta">
            <span>{post.category}</span>
            <span className="dot" aria-hidden />
            <span>{formatDate(post.publishedAt)}</span>
            <span className="dot" aria-hidden />
            <span>{readingMinutes(post.content)} 分钟阅读</span>
          </div>
        </header>

        <div className="article-layout">
          <div className="article-main">
            <div className="article-body">
              <Markdown content={post.content} />

              {post.tags.length > 0 && (
                <div className="article-tags" aria-label="文章标签">
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/posts?tag=${encodeURIComponent(tag)}`}
                      className="chip"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <footer className="article-footer">
              <p className="eyebrow">继续阅读</p>
              <div className="post-nav">
                {newer ? (
                  <Link href={`/posts/${newer.slug}`} className="post-nav-item">
                    <span className="post-nav-label">更新一篇</span>
                    <span className="post-nav-title">{newer.title}</span>
                  </Link>
                ) : (
                  <div className="post-nav-item is-empty">
                    <span className="post-nav-label">更新一篇</span>
                    <span className="post-nav-title">已经是最新的一篇了</span>
                  </div>
                )}

                {older ? (
                  <Link href={`/posts/${older.slug}`} className="post-nav-item">
                    <span className="post-nav-label">更早一篇</span>
                    <span className="post-nav-title">{older.title}</span>
                  </Link>
                ) : (
                  <div className="post-nav-item is-empty">
                    <span className="post-nav-label">更早一篇</span>
                    <span className="post-nav-title">已经是最早的一篇了</span>
                  </div>
                )}
              </div>
            </footer>
          </div>

          <ArticleToc items={toc} />
        </div>
      </article>
    </>
  );
}
