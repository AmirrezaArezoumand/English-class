import type { PrismaClient } from "../../generated/prisma/client.ts";

export const WRITING_MIN = 100;
export const WRITING_MAX = 3000;

/** Saves the writing sample. A user has at most one unfinished request. */
export function submitWriting(db: PrismaClient, userId: string, text: string): Promise<"ok" | "length" | "open"> {
  const writingText = text.trim();
  if (writingText.length < WRITING_MIN || writingText.length > WRITING_MAX) return Promise.resolve("length");
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
    if (await tx.placementRequest.findFirst({ where: { userId, state: { not: "COMPLETED" } } })) return "open";
    await tx.placementRequest.create({ data: { userId, writingText } });
    return "ok";
  });
}

/** Books an interview time. The unique slot column stops two people getting the same one. */
export async function bookSlot(db: PrismaClient, userId: string, slotId: string, now = new Date()): Promise<"ok" | "taken"> {
  const slot = await db.interviewSlot.findFirst({ where: { id: slotId, startsAt: { gt: now }, request: null } });
  if (!slot) return "taken";
  try {
    const changed = await db.placementRequest.updateMany({ where: { userId, state: "SUBMITTED" }, data: { slotId, state: "BOOKED" } });
    return changed.count === 1 ? "ok" : "taken";
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return "taken";
    throw error;
  }
}

/** Frees the user's interview time, only while it is still ahead. */
export async function cancelBooking(db: PrismaClient, userId: string, now = new Date()) {
  await db.placementRequest.updateMany({
    where: { userId, state: "BOOKED", slot: { startsAt: { gt: now } } },
    data: { slotId: null, state: "SUBMITTED" },
  });
}
