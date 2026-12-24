"use client";

import { useActionState } from "react";
import { createDiscount } from "@/features/payments/admin-actions";

export function DiscountForm() {
  const [message, action, pending] = useActionState(createDiscount, "");
  return (
    <form action={action} className="card grid gap-3 p-5 sm:grid-cols-2">
      <label className="label">کد<input className="field" name="code" dir="ltr" required /></label>
      <label className="label">نوع
        <select className="field" name="type"><option value="PERCENT">درصدی</option><option value="AMOUNT">مبلغ (تومان)</option></select>
      </label>
      <label className="label">مقدار<input className="field" name="value" inputMode="numeric" dir="ltr" required /></label>
      <label className="label">مهلت (روز، خالی = بدون مهلت)<input className="field" name="days" inputMode="numeric" dir="ltr" /></label>
      <label className="label">سقف تعداد استفاده (خالی = نامحدود)<input className="field" name="maxUses" inputMode="numeric" dir="ltr" /></label>
      <button className="btn btn-primary self-end" disabled={pending}>ساخت کد</button>
      <p role="status" className="text-sm text-muted sm:col-span-2">{message}</p>
    </form>
  );
}
