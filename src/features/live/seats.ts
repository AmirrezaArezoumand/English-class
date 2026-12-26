import type { Prisma } from "../../generated/prisma/client.ts";

/** How long an unpaid registration keeps its seat. */
export const HOLD_MS = 20 * 60_000;

type Tx = Prisma.TransactionClient;

/** Call inside a transaction, before counting seats, so two people cannot take the last one. */
export async function lockClass(tx: Tx, classId: string) {
  await tx.$executeRaw`SELECT 1 FROM "LiveClass" WHERE "id" = ${classId} FOR UPDATE`;
}

/** Seats taken by others: confirmed ones, and holds that have not run out. */
export function takenSeats(tx: Tx, classId: string, now: Date, exceptUserId?: string) {
  return tx.classRegistration.count({
    where: {
      classId,
      ...(exceptUserId ? { userId: { not: exceptUserId } } : {}),
      OR: [{ state: "CONFIRMED" }, { state: "HELD", holdExpiresAt: { gt: now } }],
    },
  });
}

/** Writes the user's registration for this class in the given state. */
export function setRegistration(tx: Tx, classId: string, userId: string, state: "HELD" | "CONFIRMED" | "REVIEW", now: Date) {
  const data = { state, holdExpiresAt: state === "HELD" ? new Date(now.getTime() + HOLD_MS) : null };
  return tx.classRegistration.upsert({
    where: { classId_userId: { classId, userId } },
    update: data,
    create: { classId, userId, ...data },
  });
}
