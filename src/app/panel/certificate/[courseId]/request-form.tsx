"use client";

import { useActionState } from "react";
import { requestCertificate } from "@/features/learning/actions";

export function RequestForm({ courseId, fullName }: { courseId: string; fullName: string }) {
  const [message, action, pending] = useActionState(requestCertificate, "");
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="courseId" value={courseId} />
      <label className="label">
        نام و نام خانوادگی روی گواهی
        <input className="field" name="fullName" defaultValue={fullName} required minLength={3} maxLength={60} />
      </label>
      <p className="text-sm text-muted">بعد از صدور، نام روی گواهی تغییر نمی‌کند.</p>
      <button className="btn btn-primary" disabled={pending}>صدور گواهی</button>
      <p role="status" className="text-sm font-bold">{message}</p>
    </form>
  );
}
