import { createHash, randomBytes } from "node:crypto";
import {
  createAuthTokenRecord,
  deleteAuthTokensForUser,
  getAuthTokenRecord,
  getUserById,
  markAuthTokenUsed,
  updateUserRecord,
} from "./data/repository";
import type { AuthToken, AuthTokenType } from "./types";

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

export function hashAuthToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueAuthToken(
  userId: string,
  type: AuthTokenType,
): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const ttl = type === "verify_email" ? VERIFY_TTL_MS : RESET_TTL_MS;

  await deleteAuthTokensForUser(userId, type);
  await createAuthTokenRecord({
    userId,
    type,
    tokenHash: hashAuthToken(token),
    expiresAt: new Date(Date.now() + ttl).toISOString(),
  });

  return token;
}

async function findValidToken(
  rawToken: string | undefined,
  type: AuthTokenType,
): Promise<AuthToken | null> {
  if (!rawToken || rawToken.length < 32 || rawToken.length > 128) return null;

  const record = await getAuthTokenRecord(hashAuthToken(rawToken), type);
  if (!record || record.usedAt) return null;
  if (new Date(record.expiresAt).getTime() <= Date.now()) return null;

  return record;
}

export async function verifyEmailToken(
  rawToken: string | undefined,
): Promise<"ok" | "invalid" | "disabled"> {
  const record = await findValidToken(rawToken, "verify_email");
  if (!record) return "invalid";

  const user = await getUserById(record.userId);
  if (!user) return "invalid";
  if (user.status === "disabled") return "disabled";

  if (user.status === "pending") {
    await updateUserRecord(user.id, { status: "active" });
  }
  await markAuthTokenUsed(record.id);

  return "ok";
}

export async function validateResetToken(rawToken: string | undefined): Promise<boolean> {
  const record = await findValidToken(rawToken, "reset_password");
  return Boolean(record);
}

export async function consumeResetToken(
  rawToken: string | undefined,
  passwordHash: string,
): Promise<"ok" | "invalid" | "disabled"> {
  const record = await findValidToken(rawToken, "reset_password");
  if (!record) return "invalid";

  const user = await getUserById(record.userId);
  if (!user) return "invalid";
  if (user.status === "disabled") return "disabled";

  await updateUserRecord(user.id, { passwordHash });
  await markAuthTokenUsed(record.id);

  return "ok";
}
