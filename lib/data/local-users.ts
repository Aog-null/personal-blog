import { promises as fs } from "node:fs";
import path from "node:path";
import type { StoredUser, User, UserRole, UserStatus } from "../types";
import { seedUsers } from "../seed/users";

const DATA_DIR = path.join(process.cwd(), ".data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

function toPublicUser(user: StoredUser): User {
  const { passwordHash: _passwordHash, ...rest } = user;
  return rest;
}

async function readAll(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoredUser[];
    if (Array.isArray(parsed)) return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  await writeAll(seedUsers);
  return seedUsers.map((user) => ({ ...user }));
}

async function writeAll(users: StoredUser[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function localGetAllUsers(): Promise<User[]> {
  const all = await readAll();
  return [...all]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(toPublicUser);
}

export async function localGetUserById(id: string): Promise<User | null> {
  const all = await readAll();
  const user = all.find((item) => item.id === id);
  return user ? toPublicUser(user) : null;
}

export async function localGetUserByEmail(email: string): Promise<StoredUser | null> {
  if (!email) return null;
  const all = await readAll();
  return all.find((item) => (item.email ?? "").toLowerCase() === email.toLowerCase()) ?? null;
}

export async function localGetUserByUsername(username: string): Promise<StoredUser | null> {
  if (!username) return null;
  const all = await readAll();
  const key = username.toLowerCase();
  return all.find((item) => (item.username ?? "").toLowerCase() === key) ?? null;
}

export async function localGetUserWithPasswordById(id: string): Promise<StoredUser | null> {
  const all = await readAll();
  return all.find((item) => item.id === id) ?? null;
}

export async function localCreateUser(user: StoredUser): Promise<User> {
  const all = await readAll();
  const email = (user.email ?? "").toLowerCase();
  const username = (user.username ?? "").toLowerCase();

  if (email && all.some((item) => (item.email ?? "").toLowerCase() === email)) {
    throw new Error("EMAIL_TAKEN");
  }
  if (username && all.some((item) => (item.username ?? "").toLowerCase() === username)) {
    throw new Error("USERNAME_TAKEN");
  }

  all.push(user);
  await writeAll(all);
  return toPublicUser(user);
}

export async function localUpdateUser(
  id: string,
  patch: {
    name?: string;
    role?: UserRole;
    status?: UserStatus;
    passwordHash?: string;
  },
): Promise<User | null> {
  const all = await readAll();
  const index = all.findIndex((item) => item.id === id);
  if (index === -1) return null;

  all[index] = { ...all[index], ...patch };
  await writeAll(all);
  return toPublicUser(all[index]);
}

export async function localDeleteUser(id: string): Promise<boolean> {
  const all = await readAll();
  const next = all.filter((user) => user.id !== id);
  if (next.length === all.length) return false;
  await writeAll(next);
  return true;
}
