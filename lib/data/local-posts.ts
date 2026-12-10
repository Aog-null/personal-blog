import { promises as fs } from "node:fs";
import path from "node:path";
import type { Post, PostInput } from "../types";
import { seedPosts } from "../seed/posts";

const DATA_DIR = path.join(process.cwd(), ".data");
const POSTS_FILE = path.join(DATA_DIR, "posts.json");

function sortByDate(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

async function readAll(): Promise<Post[]> {
  try {
    const raw = await fs.readFile(POSTS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Post[];
    if (Array.isArray(parsed)) return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  await writeAll(seedPosts);
  return seedPosts.map((post) => ({ ...post, tags: [...post.tags] }));
}

async function writeAll(posts: Post[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(POSTS_FILE, JSON.stringify(posts, null, 2), "utf8");
}

export async function localGetAllPosts(): Promise<Post[]> {
  return sortByDate(await readAll());
}

export async function localGetPublishedPosts(): Promise<Post[]> {
  const all = await readAll();
  return sortByDate(all.filter((post) => post.status === "published"));
}

export async function localGetPostBySlug(slug: string): Promise<Post | null> {
  const all = await readAll();
  return (
    all.find((post) => post.slug === slug && post.status === "published") ?? null
  );
}

export async function localGetPostById(id: string): Promise<Post | null> {
  const all = await readAll();
  return all.find((post) => post.id === id) ?? null;
}

export async function localCreatePost(input: PostInput): Promise<Post> {
  const all = await readAll();

  if (all.some((post) => post.slug === input.slug)) {
    throw new Error("SLUG_TAKEN");
  }

  const post: Post = {
    id: crypto.randomUUID(),
    ...input,
  };

  all.push(post);
  await writeAll(all);
  return post;
}

export async function localUpdatePost(
  id: string,
  input: PostInput,
): Promise<Post | null> {
  const all = await readAll();
  const index = all.findIndex((post) => post.id === id);
  if (index === -1) return null;

  if (all.some((post) => post.id !== id && post.slug === input.slug)) {
    throw new Error("SLUG_TAKEN");
  }

  const updated: Post = { ...all[index], ...input };
  all[index] = updated;
  await writeAll(all);
  return updated;
}

export async function localDeletePost(id: string): Promise<boolean> {
  const all = await readAll();
  const next = all.filter((post) => post.id !== id);
  if (next.length === all.length) return false;
  await writeAll(next);
  return true;
}
