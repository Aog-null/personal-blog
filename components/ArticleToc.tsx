import type { TocItem } from "@/lib/toc";

export function ArticleToc({ items }: { items: TocItem[] }) {
  if (items.length < 2) return null;

  return (
    <aside className="article-toc" aria-label="文章目录">
      <p className="toc-title">本文目录</p>
      <nav>
        <ol>
          {items.map((item) => (
            <li key={item.id} className={item.level === 3 ? "toc-level-3" : undefined}>
              <a href={`#${item.id}`}>{item.text}</a>
            </li>
          ))}
        </ol>
      </nav>
    </aside>
  );
}
