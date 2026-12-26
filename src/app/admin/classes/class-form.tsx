"use client";

import { useActionState } from "react";
import { saveClass } from "@/features/live/admin-actions";

export type ClassValues = {
  id: string; title: string; description: string; date: string; time: string;
  duration: string; capacity: string; price: string; meetingUrl: string; status: string;
};

export function ClassForm({ values }: { values?: ClassValues }) {
  const [message, action, pending] = useActionState(saveClass, "");
  const v = values;
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={v?.id ?? ""} />
      <label className="label">عنوان<input className="field" name="title" defaultValue={v?.title} required /></label>
      <label className="label">توضیح کوتاه<input className="field" name="description" defaultValue={v?.description} /></label>
      <label className="label">تاریخ شمسی<input className="field" name="date" dir="ltr" placeholder="1405/10/15" defaultValue={v?.date} required /></label>
      <label className="label">ساعت (تهران)<input className="field" name="time" dir="ltr" placeholder="18:30" defaultValue={v?.time} required /></label>
      <label className="label">مدت (دقیقه)<input className="field" name="duration" dir="ltr" inputMode="numeric" defaultValue={v?.duration ?? "60"} required /></label>
      <label className="label">ظرفیت<input className="field" name="capacity" dir="ltr" inputMode="numeric" defaultValue={v?.capacity ?? "10"} required /></label>
      <label className="label">قیمت (تومان، ۰ = رایگان)<input className="field" name="price" dir="ltr" inputMode="numeric" defaultValue={v?.price ?? "0"} /></label>
      <label className="label">لینک جلسه<input className="field" name="meetingUrl" dir="ltr" placeholder="https://" defaultValue={v?.meetingUrl} /></label>
      <label className="label">وضعیت
        <select className="field" name="status" defaultValue={v?.status ?? "DRAFT"}>
          <option value="DRAFT">پیش‌نویس</option><option value="PUBLISHED">منتشرشده</option><option value="ARCHIVED">بایگانی</option>
        </select>
      </label>
      <button className="btn btn-primary self-end" disabled={pending}>{v ? "ذخیره" : "ساخت کلاس"}</button>
      <p role="status" className="text-sm text-muted sm:col-span-2">{message}</p>
    </form>
  );
}
