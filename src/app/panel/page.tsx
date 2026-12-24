import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";
import { requireUser } from "@/features/auth/session";
import { CourseCard } from "@/features/courses/course-card";
import { priceLabel } from "@/features/courses/labels";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "پنل من" };

export default async function PanelPage() {
  const user = await requireUser();
  const enrollments = await getDb().enrollment.findMany({ where: { userId: user.id }, include: { course: true }, orderBy: { createdAt: "desc" } });
  const orders = await getDb().order.findMany({
    where: { userId: user.id, status: "PAID" },
    include: { items: { include: { course: true } }, payments: { where: { status: "VERIFIED" } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">پنل من</h1>
      <p className="text-muted">وارد شده با شماره <bdi>{user.phone}</bdi></p>
      <h2 className="section-title">دوره‌های من</h2>
      {enrollments.length === 0 ? (
        <p className="text-muted">هنوز دوره‌ای ندارید. <Link href="/courses" className="underline">دیدن دوره‌ها</Link></p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {enrollments.map(({ course }) => <li key={course.id}><CourseCard course={course} /></li>)}
        </ul>
      )}
      {orders.length > 0 && (
        <>
          <h2 className="section-title">خریدها</h2>
          <ul className="card divide-y divide-line px-5">
            {orders.map((order) => (
              <li key={order.id} className="flex flex-wrap justify-between gap-2 py-3">
                <Link href={`/checkout/result?order=${order.id}`} className="underline">{order.items[0].course.title}</Link>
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
