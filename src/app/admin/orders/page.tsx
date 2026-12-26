import type { Metadata } from "next";
import { requireRole } from "@/features/auth/session";
import { priceLabel } from "@/features/courses/labels";
import { recheckPayment } from "@/features/payments/admin-actions";
import { itemTitle } from "@/features/payments/item";
import { ORDER_STATUS } from "@/features/payments/labels";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "سفارش‌ها" };

export default async function OrdersPage() {
  await requireRole("ADMIN");
  const orders = await getDb().order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: true, items: { include: { course: true, liveClass: true } }, payments: true, redemption: { include: { code: true } } },
  });
  // Someone who paid twice for the same course is owed a refund.
  const paid = await getDb().orderItem.findMany({ where: { order: { status: "PAID" } }, select: { courseId: true, liveClassId: true, order: { select: { userId: true } } } });
  const reviews = await getDb().classRegistration.findMany({ where: { state: "REVIEW" } });
  const needsSeat = new Set(reviews.map((r) => `${r.userId}:${r.classId}`));
  const counts = new Map<string, number>();
  for (const { courseId, liveClassId, order } of paid) {
    const key = `${order.userId}:${courseId ?? liveClassId}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return (
    <div className="container-page space-y-4 py-12">
      <h1 className="text-2xl font-extrabold">سفارش‌ها</h1>
      {orders.length === 0 && <p className="text-muted">هنوز سفارشی ثبت نشده است.</p>}
      <ul className="space-y-3">
        {orders.map((order) => {
          const item = order.items[0];
          const payment = order.payments[0];
          const twice = order.status === "PAID" && (counts.get(`${order.userId}:${item.courseId ?? item.liveClassId}`) ?? 0) > 1;
          const noSeat = order.status === "PAID" && needsSeat.has(`${order.userId}:${item.liveClassId}`);
          return (
            <li key={order.id} className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <bdi className="font-bold">{order.user.phone}</bdi>
              <span>{itemTitle(item)}</span>
              <span className="text-accent">{priceLabel(order.totalRial)}</span>
              <span className="text-sm">{ORDER_STATUS[order.status]}</span>
              <span className="text-xs text-muted">
                {order.createdAt.toLocaleString("fa-IR", { timeZone: "Asia/Tehran" })}
                {order.redemption && <> · کد <bdi>{order.redemption.code.code}</bdi></>}
                {payment?.refId && <> · پیگیری <bdi>{payment.refId}</bdi></>}
              </span>
              {noSeat && <span className="text-sm font-bold text-accent">ظرفیت پر بود؛ نیاز به پیگیری</span>}
              {twice && <span className="text-sm font-bold text-accent">پرداخت تکراری؛ نیاز به بازگشت وجه</span>}
              {payment && payment.status !== "VERIFIED" && (
                <form action={recheckPayment} className="ms-auto">
                  <input type="hidden" name="authority" value={payment.authority} />
                  <button className="btn btn-secondary">بررسی دوباره</button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
