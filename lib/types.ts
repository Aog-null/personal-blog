export type PostStatus = "draft" | "published";

export type MessageStatus = "pending" | "approved" | "rejected";

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverUrl?: string | null;
  status: PostStatus;
  publishedAt: string;
}

export interface PostInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  status: PostStatus;
  publishedAt: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  caption: string;
  alt: string;
  sortOrder?: number;
}

export interface GalleryGroup {
  id: string;
  slug: string;
  title: string;
  description: string;
  sortOrder?: number;
  images: GalleryImage[];
}

export interface Message {
  id: string;
  nickname: string;
  content: string;
  status: MessageStatus;
  createdAt: string;
}

export type UserRole = "admin" | "editor" | "member";

export type UserStatus = "active" | "disabled" | "pending";

export interface User {
  id: string;
  username: string;
  /** 用户名注册的账号没有邮箱，此处为空字符串 */
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface StoredUser extends User {
  passwordHash: string;
}

export interface CreateUserInput {
  username: string;
  email?: string;
  name: string;
  role: UserRole;
  password: string;
}

export type AuthTokenType = "verify_email" | "reset_password";

export interface AuthToken {
  id: string;
  userId: string;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}
