"use client";

import { Bell, ChevronDown, Palette, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PaletteId } from "@/config/palettes";
import { headerNav } from "@/config/site";
import { Logo } from "./logo";
import { PalettePicker } from "./palette-picker";
import { ThemeToggle } from "./theme-toggle";

export function Header({ signedIn, palette }: { signedIn: boolean; palette: PaletteId }) {
  const account = signedIn ? { href: "/panel", label: "پنل من" } : { href: "/login", label: "ورود / ثبت نام" };
  const pathname = usePathname();

  return (
    <header>
      <div className="mx-auto flex h-18 w-full max-w-[104rem] items-center gap-2 px-3 sm:gap-3 sm:px-9">
        <Logo />
        <nav aria-label="منوی اصلی" className="hidden flex-1 lg:block">
          <ul className="flex justify-center gap-4 xl:gap-7">
            {headerNav.map(({ href, label, items }) => (
              <li key={href} className="group relative">
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="flex items-center gap-1 whitespace-nowrap border-b-2 border-transparent py-2 text-sm 2xl:text-base hover:text-accent aria-[current=page]:border-accent aria-[current=page]:font-bold aria-[current=page]:text-accent"
                >
                  {label}
                  {items && <ChevronDown aria-hidden className="size-3.5" />}
                </Link>
                {items && (
                  <ul className="panel invisible absolute right-0 top-full z-50 min-w-44 p-2 opacity-0 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {items.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} className="block rounded-xl px-3 py-2 text-sm whitespace-nowrap hover:bg-brand/30">{item.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <form action="/courses" role="search" className="relative hidden xl:block">
            <Search aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
            <input name="q" type="search" aria-label="جستجو در دوره‌ها" placeholder="جستجو در دوره‌ها..." className="h-11 w-52 rounded-full border border-line bg-surface-2 pr-10 pl-4 text-sm" />
          </form>
          <details className="relative hidden sm:block">
            <summary aria-label="انتخاب تم رنگی" className="icon-button cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <Palette aria-hidden className="size-5" />
            </summary>
            <div className="panel absolute left-0 top-full z-50 mt-2 w-64 p-3">
              <PalettePicker current={palette} />
            </div>
          </details>
          <span className="hidden sm:block">
            <ThemeToggle />
          </span>
          <Link href="/panel" aria-label="پیام‌ها و پیگیری‌های من" className="panel hidden size-11 place-items-center min-[360px]:grid sm:hidden">
            <Bell aria-hidden className="size-5" />
          </Link>
          <Link href={account.href} className="btn btn-primary gap-1.5 whitespace-nowrap px-3 text-xs sm:px-4 sm:text-sm">
            <User aria-hidden className="size-4 fill-current" />
            {account.label}
          </Link>
        </div>
      </div>
    </header>
  );
}
