import { promises as fs } from "node:fs";
import path from "node:path";
import type { Message, MessageStatus } from "../types";
import { seedMessages } from "../seed/messages";

const DATA_DIR = path.join(process.cwd(), ".data");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

async function readAll(): Promise<Message[]> {
  try {
    const raw = await fs.readFile(MESSAGES_FILE, "utf8");
    const parsed = JSON.parse(raw) as Message[];
    if (Array.isArray(parsed)) return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  await writeAll(seedMessages);
  return seedMessages.map((message) => ({ ...message }));
}

async function writeAll(messages: Message[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2), "utf8");
}

export async function localGetApprovedMessages(limit = 30): Promise<Message[]> {
  const all = await readAll();
  return all
    .filter((message) => message.status === "approved")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function localGetAllMessages(): Promise<Message[]> {
  const all = await readAll();
  return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function localCreateMessage(nickname: string, content: string): Promise<Message> {
  const all = await readAll();
  const message: Message = {
    id: crypto.randomUUID(),
    nickname,
    content,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  all.push(message);
  await writeAll(all);
  return message;
}

export async function localUpdateMessageStatus(
  id: string,
  status: MessageStatus,
): Promise<boolean> {
  const all = await readAll();
  const target = all.find((message) => message.id === id);
  if (!target) return false;
  target.status = status;
  await writeAll(all);
  return true;
}

export async function localDeleteMessage(id: string): Promise<boolean> {
  const all = await readAll();
  const next = all.filter((message) => message.id !== id);
  if (next.length === all.length) return false;
  await writeAll(next);
  return true;
}
