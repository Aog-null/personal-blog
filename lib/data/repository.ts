import type {
  AuthToken,
  AuthTokenType,
  GalleryGroup,
  Message,
  MessageStatus,
  Post,
  PostInput,
  PostStatus,
  StoredUser,
  User,
  UserRole,
  UserStatus,
} from "../types";
import { getSupabase, isSupabaseConfigured } from "../supabase";
import { seedGallery } from "../seed/gallery";
import * as local from "./local";
import * as localAuthTokens from "./local-auth-tokens";
import * as localPosts from "./local-posts";
import * as localUsers from "./local-users";

const POST_FIELDS =
  "id, slug, title, excerpt, content, category, tags, cover_url, status, published_at";

interface PostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[] | null;
  cover_url: string | null;
  status: PostStatus;
  published_at: string;
}

interface GalleryImageRow {
  id: string;
  url: string;
  caption: string | null;
  alt: string | null;
  sort_order: number | null;
}

interface GalleryGroupRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  sort_order: number | null;
  gallery_images: GalleryImageRow[] | null;
}

interface MessageRow {
  id: string;
  nickname: string;
  content: string;
  status: MessageStatus;
  created_at: string;
}

interface UserRow {
  id: string;
  username: string | null;
  email: string | null;
  name: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  password_hash?: string;
}

function mapPost(row: PostRow): Post {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    category: row.category,
    tags: row.tags ?? [],
    coverUrl: row.cover_url,
    status: row.status,
    publishedAt: row.published_at,
  };
}

function mapMessage(row: MessageRow): Message {
  return {
    id: row.id,
    nickname: row.nickname,
    content: row.content,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    username: row.username ?? "",
    email: row.email ?? "",
    name: row.name,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapStoredUser(row: UserRow): StoredUser {
  return {
    ...mapUser(row),
    passwordHash: row.password_hash ?? "",
  };
}

export async function getPublishedPosts(): Promise<Post[]> {
  if (!isSupabaseConfigured()) return localPosts.localGetPublishedPosts();

  const { data, error } = await getSupabase()
    .from("posts")
    .select(POST_FIELDS)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) throw new Error(`读取文章失败：${error.message}`);
  return (data as PostRow[] | null)?.map(mapPost) ?? [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!isSupabaseConfigured()) return localPosts.localGetPostBySlug(slug);

  const { data, error } = await getSupabase()
    .from("posts")
    .select(POST_FIELDS)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw new Error(`读取文章失败：${error.message}`);
  return data ? mapPost(data as PostRow) : null;
}

export async function getAllPosts(): Promise<Post[]> {
  if (!isSupabaseConfigured()) return localPosts.localGetAllPosts();

  const { data, error } = await getSupabase()
    .from("posts")
    .select(POST_FIELDS)
    .order("published_at", { ascending: false });

  if (error) throw new Error(`读取文章失败：${error.message}`);
  return (data as PostRow[] | null)?.map(mapPost) ?? [];
}

export async function getPostById(id: string): Promise<Post | null> {
  if (!isSupabaseConfigured()) return localPosts.localGetPostById(id);

  const { data, error } = await getSupabase()
    .from("posts")
    .select(POST_FIELDS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`读取文章失败：${error.message}`);
  return data ? mapPost(data as PostRow) : null;
}

function toPostRow(input: PostInput) {
  return {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt,
    content: input.content,
    category: input.category,
    tags: input.tags,
    status: input.status,
    published_at: input.publishedAt,
  };
}

export async function createPost(input: PostInput): Promise<Post> {
  if (!isSupabaseConfigured()) return localPosts.localCreatePost(input);

  const { data, error } = await getSupabase()
    .from("posts")
    .insert(toPostRow(input))
    .select(POST_FIELDS)
    .single();

  if (error) {
    if (error.code === "23505") throw new Error("SLUG_TAKEN");
    throw new Error(`保存文章失败：${error.message}`);
  }
  return mapPost(data as PostRow);
}

export async function updatePost(id: string, input: PostInput): Promise<Post | null> {
  if (!isSupabaseConfigured()) return localPosts.localUpdatePost(id, input);

  const { data, error } = await getSupabase()
    .from("posts")
    .update(toPostRow(input))
    .eq("id", id)
    .select(POST_FIELDS)
    .maybeSingle();

  if (error) {
    if (error.code === "23505") throw new Error("SLUG_TAKEN");
    throw new Error(`保存文章失败：${error.message}`);
  }
  return data ? mapPost(data as PostRow) : null;
}

export async function deletePost(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return localPosts.localDeletePost(id);

  const { error } = await getSupabase().from("posts").delete().eq("id", id);
  if (error) throw new Error(`删除文章失败：${error.message}`);
  return true;
}

export async function getGalleryGroups(): Promise<GalleryGroup[]> {
  if (!isSupabaseConfigured()) return seedGallery;

  const { data, error } = await getSupabase()
    .from("gallery_groups")
    .select(
      "id, slug, title, description, sort_order, gallery_images (id, url, caption, alt, sort_order)",
    )
    .order("sort_order", { ascending: true })
    .order("sort_order", { referencedTable: "gallery_images", ascending: true });

  if (error) throw new Error(`读取相册失败：${error.message}`);

  return ((data as GalleryGroupRow[] | null) ?? []).map((group) => ({
    id: group.id,
    slug: group.slug,
    title: group.title,
    description: group.description ?? "",
    sortOrder: group.sort_order ?? 0,
    images: [...(group.gallery_images ?? [])]
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((image) => ({
        id: image.id,
        url: image.url,
        caption: image.caption ?? "",
        alt: image.alt ?? image.caption ?? "",
        sortOrder: image.sort_order ?? 0,
      })),
  }));
}

export interface GalleryGroupInput {
  slug: string;
  title: string;
  description: string;
  sortOrder: number;
}

export interface GalleryImageInput {
  url: string;
  caption: string;
  alt: string;
  sortOrder: number;
}

function requireSupabaseWrites() {
  if (!isSupabaseConfigured()) {
    throw new Error("LOCAL_UNSUPPORTED");
  }
}

export async function createGalleryGroup(input: GalleryGroupInput): Promise<string> {
  requireSupabaseWrites();

  const { data, error } = await getSupabase()
    .from("gallery_groups")
    .insert({
      slug: input.slug,
      title: input.title,
      description: input.description,
      sort_order: input.sortOrder,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") throw new Error("GROUP_TAKEN");
    throw new Error(`创建相册分组失败：${error.message}`);
  }
  return (data as { id: string }).id;
}

export async function updateGalleryGroup(id: string, input: GalleryGroupInput): Promise<boolean> {
  requireSupabaseWrites();

  const { error } = await getSupabase()
    .from("gallery_groups")
    .update({
      slug: input.slug,
      title: input.title,
      description: input.description,
      sort_order: input.sortOrder,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") throw new Error("GROUP_TAKEN");
    throw new Error(`保存相册分组失败：${error.message}`);
  }
  return true;
}

export async function deleteGalleryGroup(id: string): Promise<boolean> {
  requireSupabaseWrites();

  const { error } = await getSupabase().from("gallery_groups").delete().eq("id", id);
  if (error) throw new Error(`删除相册分组失败：${error.message}`);
  return true;
}

export async function createGalleryImage(
  groupId: string,
  input: GalleryImageInput,
): Promise<string> {
  requireSupabaseWrites();

  const { data, error } = await getSupabase()
    .from("gallery_images")
    .insert({
      group_id: groupId,
      url: input.url,
      caption: input.caption,
      alt: input.alt,
      sort_order: input.sortOrder,
    })
    .select("id")
    .single();

  if (error) throw new Error(`添加照片失败：${error.message}`);
  return (data as { id: string }).id;
}

export async function updateGalleryImage(
  id: string,
  input: GalleryImageInput,
): Promise<boolean> {
  requireSupabaseWrites();

  const { error } = await getSupabase()
    .from("gallery_images")
    .update({
      url: input.url,
      caption: input.caption,
      alt: input.alt,
      sort_order: input.sortOrder,
    })
    .eq("id", id);

  if (error) throw new Error(`保存照片失败：${error.message}`);
  return true;
}

export async function deleteGalleryImage(id: string): Promise<boolean> {
  requireSupabaseWrites();

  const { error } = await getSupabase().from("gallery_images").delete().eq("id", id);
  if (error) throw new Error(`删除照片失败：${error.message}`);
  return true;
}

export async function getApprovedMessages(limit = 30): Promise<Message[]> {
  if (!isSupabaseConfigured()) return local.localGetApprovedMessages(limit);

  const { data, error } = await getSupabase()
    .from("messages")
    .select("id, nickname, content, status, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`读取留言失败：${error.message}`);
  return (data as MessageRow[] | null)?.map(mapMessage) ?? [];
}

export async function getAllMessages(): Promise<Message[]> {
  if (!isSupabaseConfigured()) return local.localGetAllMessages();

  const { data, error } = await getSupabase()
    .from("messages")
    .select("id, nickname, content, status, created_at")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`读取留言失败：${error.message}`);
  return (data as MessageRow[] | null)?.map(mapMessage) ?? [];
}

export async function createMessage(nickname: string, content: string): Promise<Message> {
  if (!isSupabaseConfigured()) return local.localCreateMessage(nickname, content);

  const { data, error } = await getSupabase()
    .from("messages")
    .insert({ nickname, content, status: "pending" })
    .select("id, nickname, content, status, created_at")
    .single();

  if (error) throw new Error(`提交留言失败：${error.message}`);
  return mapMessage(data as MessageRow);
}

export async function updateMessageStatus(
  id: string,
  status: MessageStatus,
): Promise<boolean> {
  if (!isSupabaseConfigured()) return local.localUpdateMessageStatus(id, status);

  const { error } = await getSupabase().from("messages").update({ status }).eq("id", id);
  if (error) throw new Error(`更新留言失败：${error.message}`);
  return true;
}

export async function deleteMessage(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return local.localDeleteMessage(id);

  const { error } = await getSupabase().from("messages").delete().eq("id", id);
  if (error) throw new Error(`删除留言失败：${error.message}`);
  return true;
}

const USER_FIELDS = "id, username, email, name, role, status, created_at";

export async function getUserById(id: string): Promise<User | null> {
  if (!isSupabaseConfigured()) return localUsers.localGetUserById(id);

  const { data, error } = await getSupabase()
    .from("users")
    .select(USER_FIELDS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`读取用户失败：${error.message}`);
  return data ? mapUser(data as UserRow) : null;
}

export async function getUserByIdWithPassword(id: string): Promise<StoredUser | null> {
  if (!isSupabaseConfigured()) return localUsers.localGetUserWithPasswordById(id);

  const { data, error } = await getSupabase()
    .from("users")
    .select(`${USER_FIELDS}, password_hash`)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`读取用户失败：${error.message}`);
  return data ? mapStoredUser(data as UserRow) : null;
}

export async function getUserByUsernameWithPassword(
  username: string,
): Promise<StoredUser | null> {
  if (!isSupabaseConfigured()) return localUsers.localGetUserByUsername(username);

  const { data, error } = await getSupabase()
    .from("users")
    .select(`${USER_FIELDS}, password_hash`)
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (error) throw new Error(`读取用户失败：${error.message}`);
  return data ? mapStoredUser(data as UserRow) : null;
}

export async function getUserByEmailWithPassword(
  email: string,
): Promise<StoredUser | null> {
  if (!email) return null;
  if (!isSupabaseConfigured()) return localUsers.localGetUserByEmail(email);

  const { data, error } = await getSupabase()
    .from("users")
    .select(`${USER_FIELDS}, password_hash`)
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (error) throw new Error(`读取用户失败：${error.message}`);
  return data ? mapStoredUser(data as UserRow) : null;
}

export async function getAllUsers(): Promise<User[]> {
  if (!isSupabaseConfigured()) return localUsers.localGetAllUsers();

  const { data, error } = await getSupabase()
    .from("users")
    .select(USER_FIELDS)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`读取用户失败：${error.message}`);
  return (data as UserRow[] | null)?.map(mapUser) ?? [];
}

export async function createUserRecord(input: {
  username?: string;
  email?: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  status?: UserStatus;
}): Promise<User> {
  const status = input.status ?? "active";
  const username = input.username?.trim().toLowerCase() ?? "";
  const email = input.email?.trim().toLowerCase() ?? "";

  if (!isSupabaseConfigured()) {
    return localUsers.localCreateUser({
      id: crypto.randomUUID(),
      username,
      email,
      name: input.name,
      role: input.role,
      status,
      createdAt: new Date().toISOString(),
      passwordHash: input.passwordHash,
    });
  }

  const { data, error } = await getSupabase()
    .from("users")
    .insert({
      username: username || null,
      email: email || null,
      name: input.name,
      role: input.role,
      status,
      password_hash: input.passwordHash,
    })
    .select(USER_FIELDS)
    .single();

  if (error) {
    if (error.code === "23505") {
      if (error.message.toLowerCase().includes("username")) throw new Error("USERNAME_TAKEN");
      throw new Error("EMAIL_TAKEN");
    }
    throw new Error(`创建用户失败：${error.message}`);
  }
  return mapUser(data as UserRow);
}

export async function updateUserRecord(
  id: string,
  patch: {
    name?: string;
    role?: UserRole;
    status?: UserStatus;
    passwordHash?: string;
  },
): Promise<User | null> {
  if (!isSupabaseConfigured()) return localUsers.localUpdateUser(id, patch);

  const update: Record<string, unknown> = {};
  if (patch.name !== undefined) update.name = patch.name;
  if (patch.role !== undefined) update.role = patch.role;
  if (patch.status !== undefined) update.status = patch.status;
  if (patch.passwordHash !== undefined) update.password_hash = patch.passwordHash;

  const { data, error } = await getSupabase()
    .from("users")
    .update(update)
    .eq("id", id)
    .select(USER_FIELDS)
    .maybeSingle();

  if (error) throw new Error(`更新用户失败：${error.message}`);
  return data ? mapUser(data as UserRow) : null;
}

export async function deleteUserRecord(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return localUsers.localDeleteUser(id);

  const { error } = await getSupabase().from("users").delete().eq("id", id);
  if (error) throw new Error(`删除用户失败：${error.message}`);
  return true;
}

const AUTH_TOKEN_FIELDS = "id, user_id, type, token_hash, expires_at, used_at, created_at";

interface AuthTokenRow {
  id: string;
  user_id: string;
  type: AuthTokenType;
  token_hash: string;
  expires_at: string;
  used_at: string | null;
  created_at: string;
}

function mapAuthToken(row: AuthTokenRow): AuthToken {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
    usedAt: row.used_at,
    createdAt: row.created_at,
  };
}

export async function createAuthTokenRecord(input: {
  userId: string;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: string;
}): Promise<AuthToken> {
  if (!isSupabaseConfigured()) {
    return localAuthTokens.localCreateAuthToken({
      id: crypto.randomUUID(),
      userId: input.userId,
      type: input.type,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      usedAt: null,
      createdAt: new Date().toISOString(),
    });
  }

  const { data, error } = await getSupabase()
    .from("auth_tokens")
    .insert({
      user_id: input.userId,
      type: input.type,
      token_hash: input.tokenHash,
      expires_at: input.expiresAt,
    })
    .select(AUTH_TOKEN_FIELDS)
    .single();

  if (error) throw new Error(`创建验证令牌失败：${error.message}`);
  return mapAuthToken(data as AuthTokenRow);
}

export async function getAuthTokenRecord(
  tokenHash: string,
  type: AuthTokenType,
): Promise<AuthToken | null> {
  if (!isSupabaseConfigured()) {
    return localAuthTokens.localGetAuthToken(tokenHash, type);
  }

  const { data, error } = await getSupabase()
    .from("auth_tokens")
    .select(AUTH_TOKEN_FIELDS)
    .eq("token_hash", tokenHash)
    .eq("type", type)
    .maybeSingle();

  if (error) throw new Error(`读取验证令牌失败：${error.message}`);
  return data ? mapAuthToken(data as AuthTokenRow) : null;
}

export async function markAuthTokenUsed(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    await localAuthTokens.localMarkAuthTokenUsed(id);
    return;
  }

  const { error } = await getSupabase()
    .from("auth_tokens")
    .update({ used_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(`更新验证令牌失败：${error.message}`);
}

export async function deleteAuthTokensForUser(
  userId: string,
  type: AuthTokenType,
): Promise<void> {
  if (!isSupabaseConfigured()) {
    await localAuthTokens.localDeleteAuthTokensForUser(userId, type);
    return;
  }

  const { error } = await getSupabase()
    .from("auth_tokens")
    .delete()
    .eq("user_id", userId)
    .eq("type", type);
  if (error) throw new Error(`清理验证令牌失败：${error.message}`);
}
