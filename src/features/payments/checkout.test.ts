import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";
import type { PaymentGateway, VerifyOutcome } from "../../services/payment/types.ts";
import { registerFree } from "../live/register.ts";
import { HOLD_MS } from "../live/seats.ts";
import { RESERVATION_MS, settlePayment, startCheckout } from "./checkout.ts";

const url = process.env.TEST_DATABASE_URL;

describe("checkout (needs TEST_DATABASE_URL)", { skip: !url }, () => {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  let answer: () => Promise<VerifyOutcome>;
  let asked: bigint[] = [];
  let next = 0;
  const bank: PaymentGateway = {
    name: "test",
    start: async () => ({ authority: `A${++next}`, redirectUrl: `https://bank.example/A${next}` }),
    verify: async ({ amountRial }) => {
      asked.push(amountRial);
      return answer();
    },
  };
  const deps = { db, gateway: () => bank };
  let courseId = "";

  const user = async (n: number) => (await db.user.create({ data: { phone: `0912000000${n}` } })).id;
  const buy = (userId: string, code = "") => startCheckout(deps, { userId, courseId, code, callbackUrl: "https://site.example/cb" });
  const back = (canceled = false) => settlePayment(deps, { authority: `A${next}`, canceled });
  const enrolled = () => db.enrollment.count();

  // This deletes rows: point TEST_DATABASE_URL at a throwaway database.
  async function clear() {
    for (const table of [db.discountRedemption, db.payment, db.orderItem, db.order, db.discountCode, db.enrollment, db.classRegistration, db.liveClass, db.course, db.teacherProfile, db.user]) {
      await (table as { deleteMany(): Promise<unknown> }).deleteMany();
    }
  }
  beforeEach(async () => {
    await clear();
    answer = async () => ({ paid: true, refId: "123", cardPan: null });
    asked = [];
    const teacherId = (await db.teacherProfile.create({ data: { user: { create: { phone: "09129999999" } } } })).id;
    courseId = (await db.course.create({
      data: { slug: "c", title: "C", summary: "s", description: "d", level: "A1", topic: "t", status: "PUBLISHED", priceRial: 1_000_000n, teacherId },
    })).id;
  });
  after(async () => { await clear(); await db.$disconnect(); });

  test("pays the price stored in the database and gives access once", async () => {
    const id = await user(1);
    assert.equal((await buy(id)).kind, "redirect");
    assert.equal(await enrolled(), 0);
    const results = await Promise.all([back(), back(), back()]);
    assert.ok(results.every((r) => r.state === "paid"));
    assert.ok(asked.every((amount) => amount === 1_000_000n));
    assert.equal(await enrolled(), 1);
    assert.deepEqual(await buy(id), { kind: "error", reason: "owned" });
  });

  test("a canceled or refused payment gives no access", async () => {
    const id = await user(1);
    await buy(id);
    assert.equal((await back(true)).state, "failed");
    assert.equal(asked.length, 0);
    answer = async () => ({ paid: false });
    await buy(id);
    assert.equal((await back()).state, "failed");
    assert.equal(await enrolled(), 0);
    assert.equal(await db.order.count({ where: { status: "CANCELED" } }), 2);
  });

  test("an unreachable gateway leaves the payment open for a later check", async () => {
    const id = await user(1);
    await buy(id);
    answer = async () => { throw new Error("offline"); };
    assert.equal((await back()).state, "unknown");
    assert.equal((await db.payment.findFirstOrThrow()).status, "INITIATED");
    answer = async () => ({ paid: true, refId: "9", cardPan: null });
    assert.equal((await back()).state, "paid");
    assert.equal(await enrolled(), 1);
  });

  test("ignores an authority it did not issue", async () => {
    assert.deepEqual(await settlePayment(deps, { authority: "nope", canceled: false }), { orderId: null, state: "unknown" });
    assert.equal(asked.length, 0);
  });

  test("a code lowers the price, and its limit holds against parallel buyers", async () => {
    await db.discountCode.create({ data: { code: "OFF20", type: "PERCENT", value: 20n, maxUses: 1 } });
    const [a, b] = [await user(1), await user(2)];
    const results = await Promise.all([buy(a, " off20 "), buy(b, "OFF20")]);
    assert.deepEqual(results.map((r) => r.kind).sort(), ["error", "redirect"]);
    assert.equal((await db.payment.findFirstOrThrow()).amountRial, 800_000n);
  });

  test("an abandoned payment frees the code after a while; the buyer can retry at once", async () => {
    await db.discountCode.create({ data: { code: "ONE", type: "AMOUNT", value: 100_000n, maxUses: 1 } });
    const [a, b] = [await user(1), await user(2)];
    assert.equal((await buy(a, "ONE")).kind, "redirect");
    assert.equal((await buy(a, "ONE")).kind, "redirect");
    assert.deepEqual(await buy(b, "ONE"), { kind: "error", reason: "used-up" });
    const later = { ...deps, now: new Date(Date.now() + RESERVATION_MS + 1000) };
    assert.equal((await startCheckout(later, { userId: b, courseId, code: "ONE", callbackUrl: "x" })).kind, "redirect");
  });

  test("a full discount gives access without the gateway; expired codes are refused", async () => {
    await db.discountCode.create({ data: { code: "FREE", type: "PERCENT", value: 100n } });
    await db.discountCode.create({ data: { code: "OLD", type: "PERCENT", value: 50n, endsAt: new Date(Date.now() - 1000) } });
    const id = await user(1);
    assert.deepEqual(await buy(id, "OLD"), { kind: "error", reason: "expired" });
    const before = next;
    assert.equal((await buy(id, "FREE")).kind, "free");
    assert.equal(next, before);
    assert.equal(await enrolled(), 1);
  });

  const liveClass = async (capacity: number, priceRial = 500_000n) => {
    const { teacherId } = await db.course.findFirstOrThrow();
    const data = { teacherId, title: "L", startsAt: new Date(Date.now() + 86_400_000), durationMin: 60, capacity, priceRial, status: "PUBLISHED" as const };
    return (await db.liveClass.create({ data })).id;
  };
  const join = (userId: string, liveClassId: string, when = new Date()) =>
    startCheckout({ ...deps, now: when }, { userId, liveClassId, code: "", callbackUrl: "x" });
  const stateOf = async (userId: string) => (await db.classRegistration.findFirst({ where: { userId } }))?.state;

  test("the last seat goes to one buyer, and a canceled payment frees it", async () => {
    const id = await liveClass(1);
    const [a, b] = [await user(1), await user(2)];
    const results = await Promise.all([join(a, id), join(b, id)]);
    assert.deepEqual(results.map((r) => r.kind).sort(), ["error", "redirect"]);
    const [winner, loser] = results[0].kind === "redirect" ? [a, b] : [b, a];
    assert.equal(await stateOf(winner), "HELD");
    await back(true);
    assert.equal(await stateOf(winner), "CANCELED");
    assert.equal((await join(loser, id)).kind, "redirect");
    await back();
    assert.equal(await stateOf(loser), "CONFIRMED");
  });

  test("money that arrives after the seat was resold is flagged for the admin", async () => {
    const id = await liveClass(1);
    const [a, b] = [await user(1), await user(2)];
    await join(a, id, new Date(Date.now() - HOLD_MS - 1000));
    const late = `A${next}`;
    await join(b, id);
    await back();
    assert.equal((await settlePayment(deps, { authority: late, canceled: false })).state, "paid");
    assert.equal(await stateOf(b), "CONFIRMED");
    assert.equal(await stateOf(a), "REVIEW");
  });

  test("free classes respect capacity; paid ones cannot be taken for free", async () => {
    const free = await liveClass(1, 0n);
    const paid = await liveClass(5);
    const [a, b] = [await user(1), await user(2)];
    const results = await Promise.all([registerFree(db, a, free), registerFree(db, b, free)]);
    assert.deepEqual(results.sort(), ["full", "ok"]);
    assert.equal(await registerFree(db, a, paid), "unavailable");
  });
});
