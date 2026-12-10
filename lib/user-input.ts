import type { UserRole } from "./types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.length <= 120 && EMAIL_PATTERN.test(email);
}

const USERNAME_PATTERN = /^[\p{L}\p{N}_-]{3,20}$/u;

export function normalizeUsername(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidUsername(username: string): boolean {
  return USERNAME_PATTERN.test(username);
}

/** 登录入口统一使用的账号标识（邮箱或用户名），统一转小写便于比对。 */
export function normalizeAccount(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8 && password.length <= 72;
}

export function normalizeRole(value: unknown): UserRole {
  if (value === "admin") return "admin";
  if (value === "editor") return "editor";
  return "member";
}
