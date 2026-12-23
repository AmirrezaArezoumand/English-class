"use client";

import { useActionState } from "react";
import { grantAccess } from "@/features/courses/admin-actions";

export function GrantForm({ courseId }: { courseId: string }) {
  const [message, action, pending] = useActionState(grantAccess, "");
  return (
    <form action={action} className="card flex flex-wrap items-end gap-3 p-5">
      <input type="hidden" name="courseId" value={courseId} />
      <label className="label">شماره موبایل زبان‌آموز<input className="field" name="phone" type="tel" dir="ltr" required /></label>
      <button className="btn btn-secondary" disabled={pending}>دادن دسترسی</button>
      <p role="status" className="w-full text-sm text-muted">{message}</p>
    </form>
  );
}
