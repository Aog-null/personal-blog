import type { UserRole } from "./types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.length <= 120 && EMAIL_PATTERN.test(email);
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8 && password.length <= 72;
}

export function normalizeRole(value: unknown): UserRole {
  if (value === "admin") return "admin";
  if (value === "editor") return "editor";
  return "member";
}
