"use client";

import { BookOpen, CalendarDays, House, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "خانه", icon: House },
  { href: "/courses", label: "دوره‌ها", icon: BookOpen },
  { href: "/classes", label: "برنامه کلاس‌ها", icon: CalendarDays },
  { href: "/panel", label: "پروفایل", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="ناوبری پایین" className="fixed inset-x-0 bottom-0 z-40 rounded-t-[1.25rem] border-t border-line bg-surface shadow-[0_-8px_24px_rgb(0_0_0/0.25)] pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-4">
        {items.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined} className="flex h-18 flex-col items-center justify-center gap-1 text-xs text-muted aria-[current=page]:font-bold aria-[current=page]:text-accent">
              <Icon aria-hidden className="size-6" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
