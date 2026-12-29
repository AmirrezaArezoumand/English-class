import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";
import { PalettePicker } from "@/components/layout/palette-picker";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { mainNav } from "@/config/site";
import { getCurrentUser } from "@/features/auth/session";
import { getPalette } from "@/features/theme/server";

export const metadata: Metadata = { title: "تنظیمات" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  const palette = await getPalette();
  const links = [...mainNav, { href: "/placement", label: "تعیین سطح" }, { href: "/verify", label: "اعتبارسنجی گواهی" }];
  return (
    <div className="container-page max-w-xl space-y-6 py-8">
      <h1 className="section-title">تنظیمات</h1>
      <section aria-labelledby="palette" className="card space-y-3 p-5">
        <h2 id="palette" className="font-bold">تم رنگی</h2>
        <PalettePicker key={palette} current={palette} />
      </section>
      <div className="card flex items-center justify-between px-5 py-3">
        <span className="font-bold">حالت تیره یا روشن</span>
        <ThemeToggle />
      </div>
      <nav aria-label="همه‌ی بخش‌ها">
        <ul className="card divide-y divide-line px-5">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="flex min-h-13 items-center justify-between">
                {label}
                <ChevronLeft aria-hidden className="size-4 text-accent" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {user ? <LogoutButton /> : <Link href="/login" className="btn btn-primary">ورود / ثبت نام</Link>}
    </div>
  );
}
