import type { Metadata } from "next";
import { ShowcaseNotice } from "@/components/showcase-notice";
import { getSetting } from "@/features/content/store";
import { isShowcase } from "@/lib/showcase";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "تماس با ما" };

export default async function ContactPage() {
  if (isShowcase) return <ShowcaseNotice title="تماس با ما" feature="ارسال پیام" />;
  const contact = await getSetting("contact");
  const handle = (value: string) => value.replace(/^@/, "");
  const rows = [
    { label: "تلفن", value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    { label: "ایمیل", value: contact.email, href: `mailto:${contact.email}` },
    { label: "اینستاگرام", value: handle(contact.instagram), href: `https://instagram.com/${encodeURIComponent(handle(contact.instagram))}` },
    { label: "تلگرام", value: handle(contact.telegram), href: `https://t.me/${encodeURIComponent(handle(contact.telegram))}` },
  ].filter((row) => row.value);

  return (
    <div className="container-page max-w-2xl space-y-6 py-12">
      <h1 className="text-3xl font-black">تماس با من</h1>
      <p className="leading-8 text-muted">{contact.intro}</p>
      {(rows.length > 0 || contact.address) && (
        <dl className="card space-y-2 p-6">
          {rows.map(({ label, value, href }) => (
            <div key={label} className="flex min-h-11 items-center gap-3">
              <dt className="w-24 text-sm text-muted">{label}</dt>
              <dd><a href={href} className="underline"><bdi dir="ltr">{value}</bdi></a></dd>
            </div>
          ))}
          {contact.address && (
            <div className="flex gap-3">
              <dt className="w-24 shrink-0 text-sm text-muted">نشانی</dt>
              <dd className="leading-7">{contact.address}</dd>
            </div>
          )}
        </dl>
      )}
      <ContactForm />
    </div>
  );
}
