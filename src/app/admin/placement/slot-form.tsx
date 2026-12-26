"use client";

import { useActionState } from "react";
import { addSlot } from "@/features/placement/admin-actions";

export function SlotForm() {
  const [message, action, pending] = useActionState(addSlot, "");
  return (
    <form action={action} className="card grid gap-3 p-5 sm:grid-cols-2">
      <label className="label">تاریخ شمسی<input className="field" name="date" dir="ltr" placeholder="1405/10/15" required /></label>
      <label className="label">ساعت (تهران)<input className="field" name="time" dir="ltr" placeholder="18:30" required /></label>
      <label className="label">لینک جلسه<input className="field" name="meetingUrl" dir="ltr" placeholder="https://" /></label>
      <button className="btn btn-primary self-end" disabled={pending}>افزودن زمان</button>
      <p role="status" className="text-sm text-muted sm:col-span-2">{message}</p>
    </form>
  );
}
