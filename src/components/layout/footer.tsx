import Link from "next/link";
import { mainNav, site } from "@/config/site";
import { getSetting } from "@/features/content/store";
import { Logo } from "./logo";

export async function Footer() {
  const contact = await getSetting("contact");
  const social = [
    { label: "اینستاگرام", id: contact.instagram, base: "https://instagram.com/" },
    { label: "تلگرام", id: contact.telegram, base: "https://t.me/" },
  ].filter((item) => item.id);
  return (
    <footer className="mt-20 border-t border-line">
      <div className="container-page grid gap-8 py-10 md:grid-cols-[1fr_2fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm leading-7 text-muted">{site.description}</p>
          {social.length > 0 && (
            <ul className="flex gap-4">
              {social.map(({ label, id, base }) => (
                <li key={label}>
                  <a href={base + encodeURIComponent(id.replace(/^@/, ""))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm text-accent underline">{label}</a>
                </li>
              ))}
            </ul>
          )}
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
