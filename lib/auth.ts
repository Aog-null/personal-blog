import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getUserById } from "./data/repository";
import type { User, UserRole } from "./types";

export const SESSION_COOKIE = "blog_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 小时

function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "local-dev-session-secret-change-me";
}

export function createSessionToken(userId: string): string {
  const expires = Date.now() + SESSION_MAX_AGE * 1000;
  const payload = `${userId}.${expires}`;
  const signature = createHmac("sha256", sessionSecret()).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [userId, expires, signature] = parts;
  if (!userId || Number(expires) < Date.now()) return null;

  const expected = createHmac("sha256", sessionSecret())
    .update(`${userId}.${expires}`)
    .digest("hex");

  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;

  return userId;
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const userId = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!userId) return null;

  const user = await getUserById(userId);
  if (!user || user.status !== "active") return null;

  return user;
}

export function hasRole(user: User, roles: UserRole[]): boolean {
  return roles.includes(user.role);
}
