import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { bookSlot, cancelBooking, submitWriting } from "./booking.ts";

const url = process.env.TEST_DATABASE_URL;

describe("placement (needs TEST_DATABASE_URL)", { skip: !url }, () => {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const text = "I have been learning English for two years. ".repeat(4);
  const user = async (n: number) => (await db.user.create({ data: { phone: `0913000000${n}` } })).id;
  const slot = async (inMs: number) => {
    const teacher = await db.teacherProfile.findFirstOrThrow();
    return (await db.interviewSlot.create({ data: { teacherId: teacher.id, startsAt: new Date(Date.now() + inMs) } })).id;
  };

  // This deletes rows: point TEST_DATABASE_URL at a throwaway database.
  async function clear() {
    await db.placementRequest.deleteMany();
    await db.interviewSlot.deleteMany();
    await db.teacherProfile.deleteMany();
    await db.user.deleteMany();
  }
  beforeEach(async () => {
    await clear();
    await db.teacherProfile.create({ data: { user: { create: { phone: "09139999999" } } } });
  });
  after(async () => { await clear(); await db.$disconnect(); });

  test("keeps one open request per user and checks the length", async () => {
    const id = await user(1);
    assert.equal(await submitWriting(db, id, "too short"), "length");
    const results = await Promise.all([submitWriting(db, id, text), submitWriting(db, id, text)]);
    assert.deepEqual(results.sort(), ["ok", "open"]);
  });

  test("gives a time to only one person, and canceling frees it", async () => {
    const [a, b] = [await user(1), await user(2)];
    await submitWriting(db, a, text);
    await submitWriting(db, b, text);
    const id = await slot(86_400_000);
    const results = await Promise.all([bookSlot(db, a, id), bookSlot(db, b, id)]);
    assert.deepEqual(results.sort(), ["ok", "taken"]);
    const holder = (await db.placementRequest.findFirstOrThrow({ where: { slotId: id } })).userId;
    await cancelBooking(db, holder);
    assert.equal(await bookSlot(db, holder === a ? b : a, id), "ok");
  });

  test("refuses times that have passed", async () => {
    const id = await user(1);
    await submitWriting(db, id, text);
    assert.equal(await bookSlot(db, id, await slot(-60_000)), "taken");
  });
});
