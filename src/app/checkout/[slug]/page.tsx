import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { priceLabel } from "@/features/courses/labels";
import { pay } from "@/features/payments/actions";
import { findDiscount } from "@/features/payments/checkout";
import { ERRORS } from "@/features/payments/labels";
import { applyDiscount, normalizeCode } from "@/features/payments/pricing";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "تکمیل خرید" };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ code?: string; error?: string }> };

export default async function CheckoutPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { slug } = await params;
  const query = await searchParams;
  const course = await getDb().course.findUnique({ where: { slug } });
  if (!course || course.status !== "PUBLISHED" || course.priceRial === 0n) notFound();
  const owned = await getDb().enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } });
  if (owned) redirect(`/courses/${course.slug}`);

  const code = normalizeCode(query.code ?? "").slice(0, 40);
  const found = code ? await findDiscount(getDb(), code, user.id) : null;
  const { discountRial, totalRial } = applyDiscount(course.priceRial, found?.code ?? null);
  const error = found?.problem ?? query.error;

  return (
    <div className="container-page max-w-lg space-y-5 py-12">
      <h1 className="text-2xl font-extrabold">تکمیل خرید</h1>

      <form className="card flex items-end gap-3 p-5">
        <label className="label flex-1">کد تخفیف<input className="field" name="code" dir="ltr" defaultValue={code} maxLength={40} /></label>
        <button className="btn btn-secondary min-h-12">اعمال</button>
      </form>
      {error && <p role="alert" className="text-sm font-bold text-accent">{ERRORS[error] ?? ERRORS.unavailable}</p>}

      <dl className="card space-y-3 p-5">
        <div className="flex justify-between gap-4"><dt>{course.title}</dt><dd className="shrink-0">{priceLabel(course.priceRial)}</dd></div>
        {discountRial > 0n && (
          <div className="flex justify-between gap-4 text-muted"><dt>تخفیف</dt><dd>{priceLabel(discountRial)}</dd></div>
        )}
        <div className="flex justify-between gap-4 border-t border-line pt-3 text-lg font-extrabold">
          <dt>قابل پرداخت</dt><dd className="text-accent">{priceLabel(totalRial)}</dd>
        </div>
      </dl>

      <form action={pay}>
        <input type="hidden" name="slug" value={course.slug} />
        <input type="hidden" name="code" value={found?.code ? code : ""} />
        <button className="btn btn-primary w-full">{totalRial === 0n ? "دریافت دوره" : "پرداخت"}</button>
      </form>
      <Link href={`/courses/${course.slug}`} className="block text-center text-sm text-muted underline">بازگشت به دوره</Link>
    </div>
  );
}
