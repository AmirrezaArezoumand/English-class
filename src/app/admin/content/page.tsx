import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { Field } from "@/components/admin/field";
import { requireRole } from "@/features/auth/session";
import { removeHeroPhoto, saveAbout, saveContact, saveHome } from "@/features/content/admin-actions";
import { getSetting } from "@/features/content/store";
import { FileUpload } from "@/features/courses/file-upload";
import { toPersianNumber } from "@/lib/format";

export const metadata: Metadata = { title: "محتوای سایت" };

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="border-t border-line pt-3">
      <summary className="min-h-11 cursor-pointer content-center font-extrabold">{title}</summary>
      <div className="space-y-3 py-3">{children}</div>
    </details>
  );
}

const slots = (count: number) => Array.from({ length: count }, (_, i) => i);

export default async function ContentPage() {
  await requireRole("ADMIN");
  const [home, about, contact] = await Promise.all([getSetting("home"), getSetting("about"), getSetting("contact")]);
  const n = (i: number) => toPersianNumber(i + 1);

  return (
    <div className="container-page max-w-3xl space-y-8 py-12">
      <h1 className="text-2xl font-extrabold">محتوای سایت</h1>

      <h2 className="section-title">عکس بالای صفحه‌ی اصلی</h2>
      <div className="card flex flex-wrap items-center gap-4 p-5">
        <p className="text-sm text-muted">{home.heroPhotoKey ? "عکس شما نمایش داده می‌شود." : "عکس نمونه نمایش داده می‌شود."}</p>
        <FileUpload kind="hero" id="home" label="آپلود عکس مدرس" />
        {home.heroPhotoKey && (
          <form action={removeHeroPhoto}>
            <button className="min-h-11 text-sm text-accent underline">برگشت به عکس نمونه</button>
          </form>
        )}
      </div>

      <h2 className="section-title">صفحه‌ی اصلی</h2>
      <ActionForm action={saveHome} submit="ذخیره‌ی صفحه‌ی اصلی">
        <Group title="بخش بالای صفحه">
          <Field name="badge" label="برچسب بالای تیتر" value={home.badge} max={60} />
          <Field name="titleLine1" label="تیتر، سطر اول" value={home.titleLine1} max={30} />
          <Field name="titleLine2" label="تیتر، سطر دوم" value={home.titleLine2} max={30} />
          <Field name="titleLine3" label="تیتر، سطر سوم (با خط طلایی)" value={home.titleLine3} max={30} />
          <Field name="subtitle" label="توضیح زیر تیتر" value={home.subtitle} max={200} rows={2} />
          <Field name="cardTitle" label="عنوان کارت کناری (دسکتاپ)" value={home.cardTitle} max={60} />
          {slots(4).map((i) => <Field key={i} name={`benefit${i}`} label={`مورد ${n(i)} کارت`} value={home.benefits[i]} max={60} />)}
        </Group>
        <Group title="چهار ویژگی زیر بخش بالا">
          {slots(4).map((i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-2">
              <Field name={`factTitle${i}`} label={`عنوان ${n(i)}`} value={home.facts[i]?.title} max={80} />
              <Field name={`factText${i}`} label="زیرنویس" value={home.facts[i]?.text} max={400} />
            </div>
          ))}
        </Group>
        <Group title="آمار">
          <p className="text-sm text-muted">فقط آمار واقعی را روشن کنید.</p>
          {slots(4).map((i) => (
            <div key={i} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <Field name={`statLabel${i}`} label={`عنوان ${n(i)}`} value={home.stats[i]?.label} max={40} />
              <Field name={`statValue${i}`} label="مقدار" value={home.stats[i]?.value} max={20} />
              <label className="flex min-h-12 items-center gap-2 text-sm"><input type="checkbox" name={`statShow${i}`} defaultChecked={home.stats[i]?.isVisible} />نمایش</label>
            </div>
          ))}
        </Group>
        <Group title="مسیر یادگیری">
          {slots(4).map((i) => (
            <div key={i} className="space-y-2">
              <Field name={`stepTitle${i}`} label={`گام ${n(i)}`} value={home.steps[i]?.title} max={80} />
              <Field name={`stepText${i}`} label="توضیح" value={home.steps[i]?.text} max={400} rows={2} />
            </div>
          ))}
        </Group>
        <Group title="دعوت به تعیین سطح">
          <Field name="ctaTitle" label="تیتر" value={home.ctaTitle} max={80} />
          <Field name="ctaText" label="توضیح" value={home.ctaText} max={200} />
        </Group>
        <Group title="پرسش‌های پرتکرار">
          <p className="text-sm text-muted">ردیفی که پرسش یا پاسخش خالی باشد نمایش داده نمی‌شود.</p>
          {slots(8).map((i) => (
            <div key={i} className="space-y-2">
              <Field name={`faqQ${i}`} label={`پرسش ${n(i)}`} value={home.faq[i]?.q} max={150} />
              <Field name={`faqA${i}`} label="پاسخ" value={home.faq[i]?.a} max={600} rows={2} />
            </div>
          ))}
        </Group>
      </ActionForm>

      <h2 className="section-title">درباره من</h2>
      <ActionForm action={saveAbout} submit="ذخیره‌ی «درباره من»">
        <Field name="title" label="عنوان" value={about.title} max={80} required />
        <Field name="body" label="متن (خط خالی: بند تازه · ## تیتر · - فهرست)" value={about.body} max={8000} rows={12} />
      </ActionForm>

      <h2 className="section-title">تماس</h2>
      <ActionForm action={saveContact} submit="ذخیره‌ی اطلاعات تماس">
        <Field name="intro" label="متن بالای صفحه" value={contact.intro} max={400} rows={2} />
        <Field name="phone" label="تلفن" value={contact.phone} max={20} ltr />
        <Field name="email" label="ایمیل" value={contact.email} max={80} ltr />
        <Field name="instagram" label="نام کاربری اینستاگرام" value={contact.instagram} max={40} ltr />
        <Field name="telegram" label="نام کاربری تلگرام" value={contact.telegram} max={40} ltr />
        <Field name="address" label="نشانی" value={contact.address} max={200} />
      </ActionForm>
    </div>
  );
}
