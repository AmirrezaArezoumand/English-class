import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";
import { requireUser } from "@/features/auth/session";
import { CourseCard } from "@/features/courses/course-card";
import { priceLabel } from "@/features/courses/labels";
import { ProgressBar } from "@/features/learning/progress-bar";
import { courseProgress } from "@/features/learning/service";
import { itemTitle } from "@/features/payments/item";
import { PlacementResult } from "@/features/placement/result";
import { formatWhen } from "@/lib/jalali";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "پنل من" };

export default async function PanelPage() {
  const user = await requireUser();
  const enrollments = await getDb().enrollment.findMany({ where: { userId: user.id }, include: { course: true }, orderBy: { createdAt: "desc" } });
  const orders = await getDb().order.findMany({
    where: { userId: user.id, status: "PAID" },
    include: { items: { include: { course: true, liveClass: true } }, payments: { where: { status: "VERIFIED" } } },
    orderBy: { createdAt: "desc" },
  });
  const courses = await Promise.all(
    enrollments.map(async ({ course }) => ({ course, progress: await courseProgress(getDb(), user.id, course.id) })),
  );
  const certificates = await getDb().certificate.findMany({ where: { userId: user.id }, orderBy: { issuedAt: "desc" } });
  // Classes stay listed until a few hours after they start.
  const registrations = await getDb().classRegistration.findMany({
    where: { userId: user.id, state: { in: ["CONFIRMED", "REVIEW"] }, liveClass: { startsAt: { gt: new Date(Date.now() - 6 * 3_600_000) } } },
    include: { liveClass: true },
    orderBy: { liveClass: { startsAt: "asc" } },
  });
  const placement = await getDb().placementRequest.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { slot: true } });
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">پنل من</h1>
      <p className="text-muted">وارد شده با شماره <bdi>{user.phone}</bdi></p>
      <h2 id="progress" className="section-title">دوره‌های من</h2>
      {enrollments.length === 0 ? (
        <p className="text-muted">هنوز دوره‌ای ندارید. <Link href="/courses" className="underline">دیدن دوره‌ها</Link></p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map(({ course, progress }) => (
            <li key={course.id} className="flex flex-col gap-3">
              {/* The card is full height on its own, so here it takes only the space left above the progress. */}
              <div className="flex-1"><CourseCard course={course} /></div>
              <ProgressBar value={progress.percent} label="پیشرفت" />
              {progress.complete ? (
                <Link href={`/panel/certificate/${course.id}`} className="btn btn-primary w-full">گواهی دوره</Link>
              ) : (
                progress.nextLessonId && (
                  <Link href={`/panel/learn/${course.slug}/${progress.nextLessonId}`} className="btn btn-secondary w-full">ادامه‌ی یادگیری</Link>
                )
              )}
            </li>
          ))}
        </ul>
      )}
      {certificates.length > 0 && (
        <>
          <h2 id="certificates" className="section-title">گواهی‌ها</h2>
          <ul className="card divide-y divide-line px-5">
            {certificates.map((certificate) => (
              <li key={certificate.id}>
                <Link href={`/panel/certificate/${certificate.courseId}`} className="flex min-h-12 items-center underline">{certificate.courseTitle}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
      {registrations.length > 0 && (
        <>
          <h2 className="section-title">کلاس‌های من</h2>
          <ul className="space-y-3">
            {registrations.map(({ id, state, liveClass }) => (
              <li key={id} className="card flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="font-bold">{liveClass.title}</p>
                  <p className="text-sm text-muted">{formatWhen(liveClass.startsAt)}</p>
                </div>
                {state === "REVIEW" ? (
                  <span className="text-sm font-bold text-accent">ظرفیت پر بود؛ با شما تماس می‌گیریم</span>
                ) : liveClass.status === "ARCHIVED" ? (
                  <span className="text-sm text-muted">لغو شده</span>
                ) : liveClass.meetingUrl ? (
                  <a href={liveClass.meetingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">ورود به کلاس</a>
                ) : (
                  <span className="text-sm text-muted">لینک کلاس هنوز ثبت نشده</span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <h2 className="section-title">تعیین سطح</h2>
      {placement?.state === "COMPLETED" ? (
        <PlacementResult request={placement} />
      ) : (
        <Link href="/placement" className="card block p-5">
          {!placement ? "هنوز تعیین سطح نکرده‌اید. شروع کنید." : placement.slot ? `مصاحبه: ${formatWhen(placement.slot.startsAt)}` : "متن ثبت شده؛ وقت مصاحبه را رزرو کنید."}
        </Link>
      )}
      {orders.length > 0 && (
        <>
          <h2 className="section-title">خریدها</h2>
          <ul className="card divide-y divide-line px-5">
            {orders.map((order) => (
              <li key={order.id} className="flex flex-wrap justify-between gap-2 py-3">
                <Link href={`/checkout/result?order=${order.id}`} className="underline">{itemTitle(order.items[0])}</Link>
                <span>{priceLabel(order.totalRial)}</span>
                <span className="text-sm text-muted">{order.createdAt.toLocaleDateString("fa-IR", { timeZone: "Asia/Tehran" })}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="flex flex-wrap gap-3">
        {user.role === "ADMIN" && <Link href="/admin" className="btn btn-primary">پنل ادمین</Link>}
        <LogoutButton />
      </div>
    </div>
  );
}
