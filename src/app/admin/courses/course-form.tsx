"use client";

import { useActionState } from "react";
import { saveCourse } from "@/features/courses/admin-actions";
import { LEVELS, STATUS_LABELS } from "@/features/courses/labels";

export type CourseValues = {
  id: string; title: string; slug: string; summary: string; description: string;
  level: string; topic: string; price: string; status: string;
};

export function CourseForm({ course }: { course?: CourseValues }) {
  const [message, action, pending] = useActionState(saveCourse, "");
  return (
    // Keyed by the saved values so React's form reset shows what was stored.
    <form key={JSON.stringify(course)} action={action} className="card grid gap-4 p-5 sm:grid-cols-2">
      <input type="hidden" name="id" value={course?.id ?? ""} />
      <label className="label">عنوان<input className="field" name="title" required maxLength={120} defaultValue={course?.title} /></label>
      <label className="label">نشانی (انگلیسی)<input className="field" name="slug" dir="ltr" required placeholder="ielts-speaking" defaultValue={course?.slug} /></label>
      <label className="label sm:col-span-2">خلاصه<input className="field" name="summary" required maxLength={200} defaultValue={course?.summary} /></label>
      <label className="label sm:col-span-2">توضیحات<textarea className="field py-3" name="description" rows={5} required defaultValue={course?.description} /></label>
      <label className="label">سطح
        <select className="field" name="level" defaultValue={course?.level ?? "A1"}>{LEVELS.map((level) => <option key={level}>{level}</option>)}</select>
      </label>
      <label className="label">موضوع<input className="field" name="topic" required maxLength={40} placeholder="مکالمه" defaultValue={course?.topic} /></label>
      <label className="label">قیمت (تومان، صفر = رایگان)<input className="field" name="price" dir="ltr" inputMode="numeric" required defaultValue={course?.price ?? "0"} /></label>
      <label className="label">وضعیت
        <select className="field" name="status" defaultValue={course?.status ?? "DRAFT"}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn btn-primary" disabled={pending}>{course ? "ذخیره‌ی دوره" : "ساخت دوره"}</button>
        <p role="status" className="text-sm text-muted">{message}</p>
      </div>
    </form>
  );
}
