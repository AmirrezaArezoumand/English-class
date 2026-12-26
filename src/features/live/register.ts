import type { PrismaClient } from "../../generated/prisma/client.ts";
import { lockClass, setRegistration, takenSeats } from "./seats.ts";

export type RegisterResult = "ok" | "full" | "unavailable";

/** Registration for a free class. Paid classes go through checkout. */
export function registerFree(db: PrismaClient, userId: string, classId: string, now = new Date()): Promise<RegisterResult> {
  return db.$transaction(async (tx) => {
    await lockClass(tx, classId);
    const live = await tx.liveClass.findFirst({ where: { id: classId, status: "PUBLISHED", priceRial: 0n, startsAt: { gt: now } } });
    if (!live) return "unavailable";
    if ((await takenSeats(tx, classId, now, userId)) >= live.capacity) return "full";
    await setRegistration(tx, classId, userId, "CONFIRMED", now);
    return "ok";
  });
}
