import type { StoredUser } from "../types";

/**
 * 本地模式的初始管理员账号：
 *   邮箱：admin@example.com
 *   密码：admin123
 * 登录后请到「我的账号」修改密码，或在「用户管理」中重置。
 */
export const seedUsers: StoredUser[] = [
  {
    id: "user-local-admin",
    username: "admin",
    email: "admin@example.com",
    name: "站长",
    role: "admin",
    status: "active",
    createdAt: "2026-01-01T00:00:00+08:00",
    passwordHash:
      "scrypt$5f1d6c7a9e2b4c8d0a3f6e1b7c9d2e4f$25de4904c875d04aa37a048602b33808ccec16898c728fc4c5a3784c2ef82e6121342a65308ed3a91d4ce6a9b9fe1ca4238c9f168ccb250705c6cd8c46bd1573",
  },
];
