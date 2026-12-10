import { promises as fs } from "node:fs";
import path from "node:path";
import type { AuthToken, AuthTokenType } from "../types";

const DATA_DIR = path.join(process.cwd(), ".data");
const TOKENS_FILE = path.join(DATA_DIR, "auth-tokens.json");

async function readAll(): Promise<AuthToken[]> {
  try {
    const raw = await fs.readFile(TOKENS_FILE, "utf8");
    const parsed = JSON.parse(raw) as AuthToken[];
    if (Array.isArray(parsed)) return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return [];
}

async function writeAll(tokens: AuthToken[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(TOKENS_FILE, JSON.stringify(tokens, null, 2), "utf8");
}

export async function localCreateAuthToken(token: AuthToken): Promise<AuthToken> {
  const all = await readAll();
  all.push(token);
  await writeAll(all);
  return token;
}

export async function localGetAuthToken(
  tokenHash: string,
  type: AuthTokenType,
): Promise<AuthToken | null> {
  const all = await readAll();
  return all.find((token) => token.tokenHash === tokenHash && token.type === type) ?? null;
}

export async function localMarkAuthTokenUsed(id: string): Promise<void> {
  const all = await readAll();
  const index = all.findIndex((token) => token.id === id);
  if (index === -1) return;

  all[index] = { ...all[index], usedAt: new Date().toISOString() };
  await writeAll(all);
}

export async function localDeleteAuthTokensForUser(
  userId: string,
  type: AuthTokenType,
): Promise<void> {
  const all = await readAll();
  const next = all.filter((token) => !(token.userId === userId && token.type === type));
  if (next.length !== all.length) await writeAll(next);
}
