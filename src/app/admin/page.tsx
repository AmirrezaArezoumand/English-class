import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";
import { requireRole } from "@/features/auth/session";
import { toPersianNumber } from "@/lib/format";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "پنل ادمین" };

export default async function AdminPage() {
  await requireRole("ADMIN");
  const users = await getDb().user.count();
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">پنل ادمین</h1>
      <p className="text-muted">تعداد کاربران: {toPersianNumber(users)}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/courses" className="btn btn-primary">مدیریت دوره‌ها</Link>
        <Link href="/admin/classes" className="btn btn-secondary">کلاس‌های زنده</Link>
        <Link href="/admin/placement" className="btn btn-secondary">تعیین سطح</Link>
        <Link href="/admin/submissions" className="btn btn-secondary">تکالیف</Link>
        <Link href="/admin/orders" className="btn btn-secondary">سفارش‌ها</Link>
        <Link href="/admin/discounts" className="btn btn-secondary">کدهای تخفیف</Link>
        <LogoutButton />
      </div>
    </div>
  );
}
