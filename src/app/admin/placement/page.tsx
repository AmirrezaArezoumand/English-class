import type { Metadata } from "next";
import { requireRole } from "@/features/auth/session";
import { LEVELS } from "@/features/courses/labels";
import { removeSlot, saveResult } from "@/features/placement/admin-actions";
import { getDb } from "@/lib/db";
import { formatWhen } from "@/lib/jalali";
import { SlotForm } from "./slot-form";

export const metadata: Metadata = { title: "تعیین سطح و مصاحبه" };

export default async function AdminPlacementPage() {
  await requireRole("ADMIN");
  const [slots, requests, courses] = await Promise.all([
    getDb().interviewSlot.findMany({ where: { startsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" }, include: { request: true } }),
    getDb().placementRequest.findMany({ orderBy: [{ state: "asc" }, { createdAt: "desc" }], take: 100, include: { user: true, slot: true } }),
    getDb().course.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, title: true } }),
  ]);
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">تعیین سطح</h1>

      <h2 className="section-title">زمان‌های مصاحبه</h2>
      <SlotForm />
      <ul className="space-y-2">
        {slots.map((slot) => (
          <li key={slot.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <span>{formatWhen(slot.startsAt)}</span>
            {slot.request ? (
              <span className="text-sm text-accent">رزرو شده</span>
            ) : (
              <form action={removeSlot}>
                <input type="hidden" name="id" value={slot.id} />
                <button className="btn btn-secondary">حذف</button>
              </form>
            )}
          </li>
        ))}
      </ul>

      <h2 className="section-title">درخواست‌ها</h2>
      {requests.length === 0 && <p className="text-muted">هنوز درخواستی نیست.</p>}
      {requests.map((request) => (
        <details key={request.id} className="card p-5">
          <summary className="cursor-pointer">
            <bdi className="font-bold">{request.user.phone}</bdi>{" "}
            <span className="text-sm text-muted">
              {request.state === "COMPLETED" ? `نتیجه ثبت شده: ${request.level}` : request.slot ? `مصاحبه ${formatWhen(request.slot.startsAt)}` : "هنوز زمانی رزرو نکرده"}
            </span>
          </summary>
          <p dir="ltr" className="my-4 whitespace-pre-line leading-8">{request.writingText}</p>
          <form action={saveResult} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="id" value={request.id} />
            <label className="label">سطح
              <select className="field" name="level" defaultValue={request.level ?? "A1"}>
                {LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
              </select>
            </label>
            <label className="label">دوره‌ی پیشنهادی
              <select className="field" name="recommendedSlug" defaultValue={request.recommendedSlug ?? ""}>
                <option value="">بدون پیشنهاد</option>
                {courses.map((course) => <option key={course.slug} value={course.slug}>{course.title}</option>)}
              </select>
            </label>
            <label className="label sm:col-span-2">یادداشت برای زبان‌آموز
              <textarea className="field min-h-24 py-3" name="teacherNote" defaultValue={request.teacherNote ?? ""} maxLength={2000} />
            </label>
            <button className="btn btn-primary">ثبت نتیجه</button>
          </form>
        </details>
      ))}
    </div>
  );
}
