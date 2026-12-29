"use client";

import { BookOpen, House, Play, Settings, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/config/site";
import { CourseSearch, NavMenu } from "./nav-menu";
import { ThemeToggle } from "./theme-toggle";
import styles from "./Navigation.module.css";

const items = [
  { href: "/", label: "خانه", icon: House },
  { href: "/courses", label: "دوره‌ها", icon: Play },
  { href: "/resources", label: "منابع", icon: BookOpen },
  { href: "/panel", label: "پروفایل", icon: User },
];

const otherLinks = mainNav.filter(({ href }) => !items.some((item) => item.href === href));

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="ناوبری پایین" className={styles.bottom}>
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={styles.tab}>
            <Icon aria-hidden fill={active ? "currentColor" : "none"} />
            {label}
          </Link>
        );
      })}
      <NavMenu label="تنظیمات" trigger={<><Settings aria-hidden />تنظیمات</>} buttonClass={styles.tab}>
        <ThemeToggle />
        <CourseSearch />
        <div className={styles.moreLinks}>
          {otherLinks.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
          <Link href="/placement">تعیین سطح</Link>
          <Link href="/verify">اعتبارسنجی گواهی</Link>
        </div>
      </NavMenu>
    </nav>
  );
}
