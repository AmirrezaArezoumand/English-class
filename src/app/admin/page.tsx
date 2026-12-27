import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";
import { requireRole } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { toPersianNumber } from "@/lib/format";

export const metadata: Metadata = { title: "پنل ادمین" };

export default async function AdminPage() {
  await requireRole("ADMIN");
  const db = getDb();
  const [users, waiting, messages] = await Promise.all([
    db.user.count(),
    db.submission.count({ where: { state: "SUBMITTED" } }),
    db.contactMessage.count({ where: { handled: false } }),
  ]);
  const groups = [
    { title: "آموزش", links: [["/admin/courses", "دوره‌ها"], ["/admin/classes", "کلاس‌های زنده"], ["/admin/placement", "تعیین سطح"], ["/admin/submissions", "تکالیف", waiting]] },
    { title: "محتوا", links: [["/admin/content", "صفحه‌ی اصلی و صفحه‌ها"], ["/admin/posts", "بلاگ"], ["/admin/resources", "منابع رایگان"], ["/admin/messages", "پیام‌ها", messages]] },
    { title: "کاربران و فروش", links: [["/admin/users", `کاربران (${toPersianNumber(users)} نفر)`], ["/admin/orders", "سفارش‌ها"], ["/admin/discounts", "کدهای تخفیف"]] },
  ] as const;

  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">پنل ادمین</h1>
      {groups.map((group) => (
        <section key={group.title} className="space-y-3">
          <h2 className="section-title">{group.title}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {group.links.map(([href, label, count]) => (
              <li key={href}>
                <Link href={href} className="card flex min-h-14 items-center justify-between px-5 font-bold hover:border-gold">
                  {label}
                  {count ? <span className="rounded-full bg-gold px-2.5 text-sm text-ink">{toPersianNumber(count)}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <LogoutButton />
    </div>
  );
}
