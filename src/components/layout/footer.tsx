import Link from "next/link";
import { mainNav, site } from "@/config/site";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="container-page grid gap-8 py-10 md:grid-cols-[1fr_2fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm leading-7 text-muted">{site.description}</p>
        </div>
        <nav aria-label="پیوندهای پایین صفحه">
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-4">
            {mainNav.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="block py-2 text-sm text-muted hover:text-text">{label}</Link>
              </li>
            ))}
            <li>
              <Link href="/verify" className="block py-2 text-sm text-muted hover:text-text">اعتبارسنجی گواهی</Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
