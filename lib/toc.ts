import GithubSlugger from "github-slugger";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function stripInlineMarkdown(input: string): string {
  return input
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_~`]/g, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

/**
 * 从 Markdown 中提取 h2 / h3 目录。
 * 标题 id 与 rehype-slug 的生成规则保持一致（github-slugger）。
 */
export function extractToc(markdown: string): TocItem[] {
  const withoutCode = markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/~~~[\s\S]*?~~~/g, "");

  const slugger = new GithubSlugger();
  const items: TocItem[] = [];

  for (const line of withoutCode.split(/\r?\n/)) {
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;

    const level = match[1].length;
    const text = stripInlineMarkdown(match[2]);
    const id = slugger.slug(text);

    if (text && (level === 2 || level === 3)) {
      items.push({ id, text, level });
    }
  }

  return items;
}
