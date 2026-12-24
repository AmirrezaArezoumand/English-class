import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import type { PaymentGateway } from "../../services/payment/types.ts";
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
  | { kind: "error"; reason: "unavailable" | "owned" | "gateway" | CodeProblem };

export async function startCheckout(
  { db, gateway, now = new Date() }: Deps,
  input: { userId: string; courseId: string; code: string; callbackUrl: string },
): Promise<CheckoutResult> {
  const created = await db.$transaction(async (tx) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: input.userId } });
    const course = await tx.course.findFirst({ where: { id: input.courseId, status: "PUBLISHED", priceRial: { gt: 0n } } });
    if (!course) return { error: "unavailable" as const };
    const owned = await tx.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } });
    if (owned) return { error: "owned" as const };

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

    const amounts = applyDiscount(course.priceRial, discount);
    const order = await tx.order.create({
      data: {
        userId: user.id,
        subtotalRial: course.priceRial,
        ...amounts,
        createdAt: now,
        items: { create: { courseId: course.id, priceRial: course.priceRial } },
        ...(codeId ? { redemption: { create: { codeId, userId: user.id } } } : {}),
      },
    });
    if (amounts.totalRial === 0n) await complete(tx, order.id);
    return { order, course, user };
  });

  if ("error" in created) return { kind: "error", reason: created.error! };
  const { order, course, user } = created;
  if (order.totalRial === 0n) return { kind: "free", orderId: order.id };

  try {
    const bank = gateway();
    const started = await bank.start({
      amountRial: order.totalRial,
      description: `خرید دوره‌ی ${course.title}`,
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
    await db.order.update({ where: { id: order.id }, data: { status: "CANCELED" } });
    return { kind: "error", reason: "gateway" };
  }
}

/** Marks the order paid and gives access. Safe to run twice. */
async function complete(tx: Tx, orderId: string) {
  const order = await tx.order.update({ where: { id: orderId }, data: { status: "PAID" }, include: { items: true } });
  for (const item of order.items) {
    await tx.enrollment.upsert({
      where: { userId_courseId: { userId: order.userId, courseId: item.courseId } },
      update: {},
      create: { userId: order.userId, courseId: item.courseId },
    });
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
    db.$transaction([
      db.payment.updateMany({ where: { id: payment.id, status: { not: "VERIFIED" } }, data: { status: "FAILED" } }),
      db.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "CANCELED" } }),
    ]);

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
    if (first.count === 1) await complete(tx, orderId);
  });
  return { orderId, state: "paid" };
}
