import { createHash, randomBytes } from "node:crypto";

/** How long an emailed reset link stays valid. */
export const RESET_TTL_MS = 30 * 60_000;

/** Only the hash is stored, so a database leak can't be used to reset passwords. */
export const hashResetToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function newResetToken(now = Date.now()) {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashResetToken(token), expiresAt: new Date(now + RESET_TTL_MS) };
}

export type ResetCheck = "ok" | "unknown" | "used" | "expired";

export function checkReset(row: { usedAt: Date | null; expiresAt: Date } | null, now = Date.now()): ResetCheck {
  if (!row) return "unknown";
  if (row.usedAt) return "used";
  if (row.expiresAt.getTime() <= now) return "expired";
  return "ok";
}

export const RESET_ERRORS: Record<Exclude<ResetCheck, "ok">, string> = {
  unknown: "This reset link isn't valid. Request a new one.",
  used: "This reset link has already been used. Request a new one if you need to.",
  expired: "This reset link has expired. Request a new one.",
};
