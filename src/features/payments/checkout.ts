import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import type { PaymentGateway } from "../../services/payment/types.ts";
import { HOLD_MS, lockClass, setRegistration, takenSeats } from "../live/seats.ts";
import { applyDiscount, normalizeCode } from "./pricing.ts";

/** How long an unfinished payment keeps a place among a code's limited uses. */
export const RESERVATION_MS = 30 * 60_000;

type Tx = Prisma.TransactionClient;
type Deps = { db: PrismaClient; gateway: () => PaymentGateway; now?: Date };

export type CodeProblem = "unknown" | "expired" | "used-up" | "already-used";

/** Looks a code up and says whether this user may use it now. */
export async function findDiscount(tx: Tx, input: string, userId: string, now = new Date()) {
  const code = await tx.discountCode.findUnique({ where: { code: normalizeCode(input) } });
  if (!code) return { problem: "unknown" as CodeProblem };
  if (code.endsAt && code.endsAt <= now) return { problem: "expired" as CodeProblem };
  const used = await tx.discountRedemption.count({ where: { codeId: code.id, userId, order: { status: "PAID" } } });
  if (used > 0) return { problem: "already-used" as CodeProblem };
  if (code.maxUses !== null) {
    const taken = await tx.discountRedemption.count({
      where: {
        codeId: code.id,
        OR: [
          { order: { status: "PAID" } },
          // Other people who are at the bank right now. The user's own retries do not count.
          { userId: { not: userId }, order: { status: "PENDING", createdAt: { gt: new Date(now.getTime() - RESERVATION_MS) } } },
        ],
      },
    });
    if (taken >= code.maxUses) return { problem: "used-up" as CodeProblem };
  }
  return { code };
}

export type CheckoutResult =
  | { kind: "redirect"; url: string }
  | { kind: "free"; orderId: string }
  | { kind: "error"; reason: "unavailable" | "owned" | "full" | "gateway" | CodeProblem };

export type Product = { courseId: string } | { liveClassId: string };

/** Checks that this user may buy the product now, and holds a seat for a class. */
async function reserve(tx: Tx, product: Product, userId: string, now: Date) {
  if ("courseId" in product) {
    const course = await tx.course.findFirst({ where: { id: product.courseId, status: "PUBLISHED", priceRial: { gt: 0n } } });
    if (!course) return { error: "unavailable" as const };
    const owned = await tx.enrollment.findUnique({ where: { userId_courseId: { userId, courseId: course.id } } });
    if (owned) return { error: "owned" as const };
    return { priceRial: course.priceRial, description: `خرید دوره‌ی ${course.title}` };
  }
  await lockClass(tx, product.liveClassId);
  const live = await tx.liveClass.findFirst({
    where: { id: product.liveClassId, status: "PUBLISHED", priceRial: { gt: 0n }, startsAt: { gt: now } },
  });
  if (!live) return { error: "unavailable" as const };
  const mine = await tx.classRegistration.findUnique({ where: { classId_userId: { classId: live.id, userId } } });
  if (mine?.state === "CONFIRMED" || mine?.state === "REVIEW") return { error: "owned" as const };
  if ((await takenSeats(tx, live.id, now, userId)) >= live.capacity) return { error: "full" as const };
  return { priceRial: live.priceRial, description: `ثبت‌نام کلاس ${live.title}`, holdClassId: live.id };
}

export async function startCheckout(
  { db, gateway, now = new Date() }: Deps,
  input: Product & { userId: string; code: string; callbackUrl: string },
): Promise<CheckoutResult> {
  const product: Product = "courseId" in input ? { courseId: input.courseId } : { liveClassId: input.liveClassId };
  const created = await db.$transaction(async (tx) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: input.userId } });
    const item = await reserve(tx, product, user.id, now);
    if ("error" in item) return { error: item.error };

    let codeId: string | null = null;
    let discount = null;
    if (input.code.trim()) {
      // Lock the code's row so two buyers cannot both take its last use.
      await tx.$executeRaw`SELECT 1 FROM "DiscountCode" WHERE "code" = ${normalizeCode(input.code)} FOR UPDATE`;
      const found = await findDiscount(tx, input.code, user.id, now);
      if (!found.code) return { error: found.problem };
      codeId = found.code.id;
      discount = found.code;
    }

    const amounts = applyDiscount(item.priceRial, discount);
    const order = await tx.order.create({
      data: {
        userId: user.id,
        subtotalRial: item.priceRial,
        ...amounts,
        createdAt: now,
        items: { create: { ...product, priceRial: item.priceRial } },
        ...(codeId ? { redemption: { create: { codeId, userId: user.id } } } : {}),
      },
    });
    if (item.holdClassId) await setRegistration(tx, item.holdClassId, user.id, "HELD", now);
    if (amounts.totalRial === 0n) await complete(tx, order.id, now);
    return { order, description: item.description, user };
  });

  if ("error" in created) return { kind: "error", reason: created.error! };
  const { order, description, user } = created;
  if (order.totalRial === 0n) return { kind: "free", orderId: order.id };

  try {
    const bank = gateway();
    const started = await bank.start({
      amountRial: order.totalRial,
      description,
      callbackUrl: input.callbackUrl,
      mobile: user.phone,
      orderId: order.id,
    });
    await db.payment.create({
      data: { orderId: order.id, gateway: bank.name, authority: started.authority, amountRial: order.totalRial },
    });
    return { kind: "redirect", url: started.redirectUrl };
  } catch (error) {
    console.error("Could not start the payment", error);
    await db.$transaction((tx) => cancel(tx, order.id, now));
    return { kind: "error", reason: "gateway" };
  }
}

/** Marks the order paid and gives access. Safe to run twice. */
async function complete(tx: Tx, orderId: string, now: Date) {
  const order = await tx.order.update({ where: { id: orderId }, data: { status: "PAID" }, include: { items: true } });
  for (const { courseId, liveClassId } of order.items) {
    if (courseId) {
      await tx.enrollment.upsert({
        where: { userId_courseId: { userId: order.userId, courseId } },
        update: {},
        create: { userId: order.userId, courseId },
      });
    } else if (liveClassId) {
      await lockClass(tx, liveClassId);
      const live = await tx.liveClass.findUniqueOrThrow({ where: { id: liveClassId } });
      // A late payment can arrive after the hold ran out and someone else took the seat.
      const seatFree = live.status === "PUBLISHED" && (await takenSeats(tx, liveClassId, now, order.userId)) < live.capacity;
      await setRegistration(tx, liveClassId, order.userId, seatFree ? "CONFIRMED" : "REVIEW", now);
    }
  }
}

/** Closes an unpaid order and frees its seat, unless the same buyer has another attempt open. */
async function cancel(tx: Tx, orderId: string, now: Date) {
  const changed = await tx.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "CANCELED" } });
  if (changed.count === 0) return;
  const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  for (const { liveClassId } of order.items) {
    if (!liveClassId) continue;
    const other = await tx.order.count({
      where: { userId: order.userId, status: "PENDING", createdAt: { gt: new Date(now.getTime() - HOLD_MS) }, items: { some: { liveClassId } } },
    });
    if (other === 0) {
      await tx.classRegistration.updateMany({
        where: { classId: liveClassId, userId: order.userId, state: "HELD" },
        data: { state: "CANCELED", holdExpiresAt: null },
      });
    }
  }
}

export type SettleResult = { orderId: string | null; state: "paid" | "failed" | "unknown" };

/**
 * Handles the buyer's return from the gateway, or an admin's re-check.
 * The amount comes from our own record, never from the request.
 */
export async function settlePayment(
  { db, gateway, now = new Date() }: Deps,
  input: { authority: string; canceled: boolean },
): Promise<SettleResult> {
  const bank = gateway();
  const payment = await db.payment.findUnique({ where: { gateway_authority: { gateway: bank.name, authority: input.authority } } });
  if (!payment) return { orderId: null, state: "unknown" };
  const { orderId } = payment;
  if (payment.status === "VERIFIED") return { orderId, state: "paid" };

  const fail = () =>
    db.$transaction(async (tx) => {
      await tx.payment.updateMany({ where: { id: payment.id, status: { not: "VERIFIED" } }, data: { status: "FAILED" } });
      await cancel(tx, orderId, now);
    });

  if (input.canceled) {
    await fail();
    return { orderId, state: "failed" };
  }

  let outcome;
  try {
    outcome = await bank.verify({ authority: payment.authority, amountRial: payment.amountRial });
  } catch (error) {
    console.error("Could not verify the payment", error);
    return { orderId, state: "unknown" };
  }
  if (!outcome.paid) {
    await fail();
    return { orderId, state: "failed" };
  }

  const { refId, cardPan } = outcome;
  await db.$transaction(async (tx) => {
    // Only the first of several parallel callbacks changes anything.
    const first = await tx.payment.updateMany({
      where: { id: payment.id, status: { not: "VERIFIED" } },
      data: { status: "VERIFIED", refId, cardPan, verifiedAt: now },
    });
    if (first.count === 1) await complete(tx, orderId, now);
  });
  return { orderId, state: "paid" };
}
