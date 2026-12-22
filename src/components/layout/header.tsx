"use client";

import { Menu, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { mainNav } from "@/config/site";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function Header({ signedIn }: { signedIn: boolean }) {
  const account = signedIn ? { href: "/panel", label: "پنل من" } : { href: "/login", label: "ورود / ثبت‌نام" };
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = mainNav.map(({ href, label }) => (
    <li key={href}>
      <Link
        href={href}
        onClick={() => setOpen(false)}
        aria-current={pathname === href ? "page" : undefined}
        className="block border-b-2 border-transparent py-3 text-sm text-muted hover:text-text aria-[current=page]:border-gold aria-[current=page]:font-bold aria-[current=page]:text-text lg:py-2"
      >
        {label}
      </Link>
    </li>
  ));

  return (
    <header className="border-b border-line">
      <div className="container-page flex h-20 items-center justify-between gap-3">
        <Logo />
        <nav aria-label="منوی اصلی" className="hidden lg:block">
          <ul className="flex gap-5">{links}</ul>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href={account.href} className="btn btn-secondary hidden text-sm sm:inline-flex">
            <User aria-hidden className="size-4" />
            {account.label}
          </Link>
          <button type="button" className="icon-button lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label="منو" onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>
      <nav id="mobile-menu" aria-label="منوی موبایل" hidden={!open} className="border-t border-line lg:hidden">
        <ul className="container-page py-2">
          {links}
          <li className="sm:hidden">
            <Link href={account.href} onClick={() => setOpen(false)} className="block py-3 text-sm font-bold">
              {account.label}
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
