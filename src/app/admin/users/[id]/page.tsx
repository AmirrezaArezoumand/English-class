import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/features/auth/session";
import { changeRole } from "@/features/content/admin-actions";
import { ROLE_LABELS } from "@/features/content/roles";
import { priceLabel } from "@/features/courses/labels";
import { itemTitle } from "@/features/payments/item";
import { ORDER_STATUS } from "@/features/payments/labels";
import { getDb } from "@/lib/db";
import { formatDay, formatWhen } from "@/lib/jalali";

export const metadata: Metadata = { title: "کاربر" };

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireRole("ADMIN");
  const user = await getDb().user.findUnique({
    where: { id: (await params).id },
    include: {
      enrollments: { include: { course: true } },
      registrations: { where: { state: { in: ["CONFIRMED", "REVIEW"] } }, include: { liveClass: true } },
      orders: { include: { items: { include: { course: true, liveClass: true } } }, orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!user) notFound();
  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <Link href="/admin/users" className="text-sm text-muted underline">بازگشت به کاربران</Link>
      <h1 className="text-2xl font-extrabold"><bdi>{user.phone}</bdi> {user.fullName}</h1>
      <p className="text-sm text-muted">عضو از {formatDay(user.createdAt)}</p>
      {user.id === admin.id ? (
        <p className="text-muted">نقش خودتان را نمی‌توانید تغییر دهید.</p>
      ) : (
        <form action={changeRole} className="card flex flex-wrap items-end gap-3 p-5">
          <input type="hidden" name="id" value={user.id} />
          <label className="label">
            نقش
            <select key={user.role} name="role" defaultValue={user.role} className="field">
              {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <button className="btn btn-secondary">ذخیره‌ی نقش</button>
          <p className="w-full text-xs text-muted">ادمین به همه‌ی بخش‌ها دسترسی دارد. نقش مدرس فعلاً دسترسی اضافه‌ای ندارد.</p>
        </form>
      )}
      <h2 className="section-title">دوره‌ها</h2>
      {user.enrollments.length === 0 && <p className="text-muted">دوره‌ای ندارد.</p>}
      <ul>{user.enrollments.map((e) => <li key={e.id} className="py-1">{e.course.title}</li>)}</ul>
      <h2 className="section-title">کلاس‌های زنده</h2>
      {user.registrations.length === 0 && <p className="text-muted">ثبت‌نامی ندارد.</p>}
      <ul>{user.registrations.map((r) => <li key={r.id} className="py-1">{r.liveClass.title} · {formatWhen(r.liveClass.startsAt)}</li>)}</ul>
      <h2 className="section-title">سفارش‌ها</h2>
      {user.orders.length === 0 && <p className="text-muted">سفارشی ندارد.</p>}
      <ul>
        {user.orders.map((order) => (
          <li key={order.id} className="py-1">{itemTitle(order.items[0])} · {priceLabel(order.totalRial)} · {ORDER_STATUS[order.status]}</li>
        ))}
      </ul>
    </div>
  );
}
