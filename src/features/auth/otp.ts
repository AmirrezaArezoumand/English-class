import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import type { PrismaClient } from "../../generated/prisma/client.ts";

export const OTP_TTL_MS = 120_000;
export const RESEND_COOLDOWN_MS = 60_000;
export const MAX_ATTEMPTS = 5;
export const MAX_PER_PHONE_PER_HOUR = 5;
export const MAX_PER_IP_PER_HOUR = 20;
const HOUR_MS = 3_600_000;

type Deps = {
  db: PrismaClient;
  secret: string;
  now?: Date;
};

function hashCode(secret: string, phone: string, code: string): string {
  return createHmac("sha256", secret).update(`${phone}:${code}`).digest("hex");
}

export type IssueResult = { ok: true; id: string; code: string } | { ok: false; reason: "cooldown" | "limit" };

export async function issueOtp({ db, secret, now = new Date() }: Deps, phone: string, ip: string): Promise<IssueResult> {
  const hourAgo = new Date(now.getTime() - HOUR_MS);
  return db.$transaction(async (tx) => {
    // Serialise requests for the same IP and phone so parallel calls cannot pass the limits.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`ip:${ip}`}))`;
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`phone:${phone}`}))`;

    await tx.otpCode.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - 24 * HOUR_MS) } } });

    const last = await tx.otpCode.findFirst({ where: { phone }, orderBy: { createdAt: "desc" } });
    if (last && now.getTime() - last.createdAt.getTime() < RESEND_COOLDOWN_MS) {
      return { ok: false, reason: "cooldown" } as const;
    }
    const byPhone = await tx.otpCode.count({ where: { phone, createdAt: { gt: hourAgo } } });
    const byIp = await tx.otpCode.count({ where: { ip, createdAt: { gt: hourAgo } } });
    if (byPhone >= MAX_PER_PHONE_PER_HOUR || byIp >= MAX_PER_IP_PER_HOUR) {
      return { ok: false, reason: "limit" } as const;
    }

    const code = String(randomInt(0, 100_000)).padStart(5, "0");
    const row = await tx.otpCode.create({
      data: { phone, ip, codeHash: hashCode(secret, phone, code), createdAt: now, expiresAt: new Date(now.getTime() + OTP_TTL_MS) },
    });
    return { ok: true, id: row.id, code } as const;
  });
}

/** Checks the latest code for this phone. A code works once and allows a few attempts. */
export async function consumeOtp({ db, secret, now = new Date() }: Deps, phone: string, code: string): Promise<boolean> {
  const row = await db.otpCode.findFirst({ where: { phone }, orderBy: { createdAt: "desc" } });
  if (!row) return false;

  // Count the attempt first, atomically, so parallel guesses cannot exceed the limit.
  const counted = await db.otpCode.updateMany({
    where: { id: row.id, consumedAt: null, expiresAt: { gt: now }, attempts: { lt: MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });
  if (counted.count !== 1) return false;

  const matches = timingSafeEqual(Buffer.from(row.codeHash), Buffer.from(hashCode(secret, phone, code)));
  if (!matches) return false;

  const consumed = await db.otpCode.updateMany({ where: { id: row.id, consumedAt: null }, data: { consumedAt: now } });
  return consumed.count === 1;
}
