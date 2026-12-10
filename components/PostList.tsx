import Link from "next/link";
import type { Post } from "@/lib/types";
import { formatDate, readingMinutes } from "@/lib/utils";

interface PostListProps {
  posts: Post[];
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return <div className="empty-state">没有找到匹配的文章，试试更换关键词或清除筛选。</div>;
  }

  return (
    <div className="post-list">
      {posts.map((post, index) => (
        <Link key={post.id} href={`/posts/${post.slug}`} className="post-item">
          <span className="post-index" aria-hidden>
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="post-body">
            <h3>{post.title}</h3>
            <p className="post-excerpt">{post.excerpt}</p>
            <div className="post-meta">
              <span>{post.category}</span>
              <span className="dot" aria-hidden />
              <span>{formatDate(post.publishedAt)}</span>
              <span className="dot" aria-hidden />
              <span>{readingMinutes(post.content)} 分钟阅读</span>
              {post.tags.length > 0 && (
                <>
                  <span className="dot" aria-hidden />
                  <span>{post.tags.map((tag) => `#${tag}`).join("  ")}</span>
                </>
              )}
            </div>
          </div>
          <span className="post-arrow" aria-hidden>
            →
          </span>
        </Link>
      ))}
    </div>
  );
}
