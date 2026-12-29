"use client";

import { BookOpen, House, Play, Settings, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "خانه", icon: House },
  { href: "/courses", label: "دوره‌ها", icon: Play },
  { href: "/resources", label: "منابع", icon: BookOpen },
  { href: "/panel", label: "پروفایل", icon: User },
  { href: "/settings", label: "تنظیمات", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="ناوبری پایین" className="panel fixed inset-x-2 bottom-2 z-40 pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5 py-1">
        {items.map(({ href, label, icon: Icon }) => (
          <li key={href} className="border-s border-line/70 first:border-s-0">
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="mx-0.5 flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs aria-[current=page]:nav-active aria-[current=page]:font-bold"
            >
              <Icon aria-hidden className="size-6" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
