"use client";

import { Bell, ChevronDown, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Logo } from "./logo";
import { CourseSearch, NavMenu } from "./nav-menu";
import { ThemeToggle } from "./theme-toggle";
import { getUpdates } from "./updates";
import styles from "./Navigation.module.css";

const categories = [
  {
    label: "دوره‌ها",
    links: [
      ["/courses", "همه دوره‌ها"],
      ["/courses?level=A1", "مبتدی"],
      ["/courses?q=گرامر", "گرامر"],
      ["/courses?q=مکالمه", "مکالمه"],
    ],
  },
  {
    label: "آموزش‌ها",
    links: [
      ["/classes", "برنامه کلاس‌ها"],
      ["/placement", "تعیین سطح"],
      ["/panel", "پنل من"],
    ],
  },
  {
    label: "منابع آموزشی",
    links: [
      ["/resources", "منابع رایگان"],
      ["/blog", "بلاگ آموزشی"],
    ],
  },
  {
    label: "درباره ما",
    links: [
      ["/about", "درباره ما"],
      ["/verify", "اعتبارسنجی گواهی"],
    ],
    appearance: true,
  },
];

function Updates() {
  const [updates, setUpdates] = useState<Awaited<ReturnType<typeof getUpdates>>>();
  const [pending, startTransition] = useTransition();
  return (
    <NavMenu
      label="اطلاعیه‌ها"
      buttonClass={styles.bell}
      trigger={<><Bell aria-hidden />{updates === undefined && !pending && <span />}</>}
      onOpen={() => startTransition(async () => setUpdates(await getUpdates()))}
    >
      <strong>اطلاعیه‌ها</strong>
      <div role="status">
        {pending ? "در حال دریافت…" : !updates ? "دریافت اطلاعیه‌ها ممکن نشد." :
          !updates.live && !updates.post ? "هنوز اطلاعیه‌ای منتشر نشده است." : (
            <>
              {updates.live && (
                <Link href="/classes">کلاس بعدی، {updates.live.title}<small>{updates.live.time} به وقت تهران</small></Link>
              )}
              {updates.post && <Link href={`/blog/${updates.post.slug}`}>تازه‌ترین مطلب، {updates.post.title}</Link>}
            </>
          )}
      </div>
      <Link href="/classes">مشاهده برنامه کلاس‌ها</Link>
    </NavMenu>
  );
}

export function Header({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  return (
    <header className={styles.header}>
      <Logo />
      <nav aria-label="منوی اصلی" className={styles.desktop}>
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>صفحه اصلی</Link>
        {categories.map(({ label, links, appearance }) => (
          <NavMenu
            key={label}
            label={label}
            buttonClass={styles.trigger}
            trigger={<>{label}<ChevronDown aria-hidden strokeWidth={3} /></>}
          >
            {links.map(([href, text]) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{text}</Link>
            ))}
            {appearance && <ThemeToggle />}
          </NavMenu>
        ))}
        <Link href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>تماس با ما</Link>
      </nav>
      <div className={styles.actions}>
        <CourseSearch />
        <Updates />
        <Link href={signedIn ? "/panel" : "/login"} className={styles.account}>
          <User aria-hidden strokeWidth={1.5} fill="currentColor" />
          {signedIn ? "پنل من" : "ورود / ثبت نام"}
        </Link>
      </div>
    </header>
  );
}
