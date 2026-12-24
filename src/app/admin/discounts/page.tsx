import type { Metadata } from "next";
import { requireRole } from "@/features/auth/session";
import { priceLabel } from "@/features/courses/labels";
import { endDiscount } from "@/features/payments/admin-actions";
import { getDb } from "@/lib/db";
import { toPersianNumber } from "@/lib/format";
import { DiscountForm } from "./discount-form";

export const metadata: Metadata = { title: "کدهای تخفیف" };

export default async function DiscountsPage() {
  await requireRole("ADMIN");
  const codes = await getDb().discountCode.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { redemptions: { where: { order: { status: "PAID" } } } } } },
  });
  const now = new Date();
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">کدهای تخفیف</h1>
      <DiscountForm />
      <ul className="space-y-3">
        {codes.map((code) => {
          const ended = code.endsAt !== null && code.endsAt <= now;
          return (
            <li key={code.id} className="card flex flex-wrap items-center gap-4 p-4">
              <bdi className="font-extrabold">{code.code}</bdi>
              <span>{code.type === "PERCENT" ? `${toPersianNumber(Number(code.value))} درصد` : priceLabel(code.value)}</span>
              <span className="text-sm text-muted">
                استفاده: {toPersianNumber(code._count.redemptions)}{code.maxUses !== null && ` از ${toPersianNumber(code.maxUses)}`}
                {code.endsAt && ` · ${ended ? "تمام‌شده" : `تا ${code.endsAt.toLocaleDateString("fa-IR", { timeZone: "Asia/Tehran" })}`}`}
              </span>
              {!ended && (
                <form action={endDiscount} className="ms-auto">
                  <input type="hidden" name="id" value={code.id} />
                  <button className="btn btn-secondary">پایان دادن</button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
