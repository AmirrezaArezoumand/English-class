import { BookOpen, CalendarDays, Headphones, TrendingUp } from "lucide-react";
import Link from "next/link";

const items = [
  { href: "/placement", title: "تعیین سطح", text: "ارزیابی رایگان زبان", icon: TrendingUp },
  { href: "/contact", title: "پشتیبانی آموزشی", text: "همراهی در طول مسیر", icon: Headphones },
  { href: "/classes", title: "برنامه کلاس‌ها", text: "زمان‌بندی و ثبت‌نام", icon: CalendarDays },
  { href: "/resources", title: "منابع رایگان", text: "جزوه و تمرین", icon: BookOpen },
];

export function QuickAccess() {
  return (
    <nav aria-label="دسترسی سریع" className="container-page mt-10">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
        {items.map(({ href, title, text, icon: Icon }) => (
          <li key={href} className="bg-surface">
            <Link href={href} className="flex h-full flex-col items-center gap-2 p-4 text-center hover:bg-bg focus-visible:-outline-offset-4 sm:flex-row sm:text-start">
              <Icon aria-hidden className="size-7 shrink-0 text-accent" />
              <span>
                <span className="block font-bold">{title}</span>
                <span className="block text-xs leading-6 text-muted">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
