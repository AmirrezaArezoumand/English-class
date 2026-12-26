import Link from "next/link";
import { priceLabel } from "@/features/courses/labels";
import { getDb } from "@/lib/db";
import { pay } from "./actions";
import { findDiscount } from "./checkout";
import { ERRORS } from "./labels";
import { applyDiscount, normalizeCode } from "./pricing";

type Props = {
  userId: string;
  title: string;
  priceRial: bigint;
  query: { code?: string; error?: string };
  target: { slug: string } | { classId: string };
  back: { href: string; label: string };
  payLabel?: string;
};

/** The order summary and discount box shared by courses and classes. */
export async function CheckoutSummary({ userId, title, priceRial, query, target, back, payLabel = "دریافت" }: Props) {
  const code = normalizeCode(query.code ?? "").slice(0, 40);
  const found = code ? await findDiscount(getDb(), code, userId) : null;
  const { discountRial, totalRial } = applyDiscount(priceRial, found?.code ?? null);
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
        <div className="flex justify-between gap-4"><dt>{title}</dt><dd className="shrink-0">{priceLabel(priceRial)}</dd></div>
        {discountRial > 0n && (
          <div className="flex justify-between gap-4 text-muted"><dt>تخفیف</dt><dd>{priceLabel(discountRial)}</dd></div>
        )}
        <div className="flex justify-between gap-4 border-t border-line pt-3 text-lg font-extrabold">
          <dt>قابل پرداخت</dt><dd className="text-accent">{priceLabel(totalRial)}</dd>
        </div>
      </dl>

      <form action={pay}>
        {Object.entries(target).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
        <input type="hidden" name="code" value={found?.code ? code : ""} />
        <button className="btn btn-primary w-full">{totalRial === 0n ? payLabel : "پرداخت"}</button>
      </form>
      <Link href={back.href} className="block text-center text-sm text-muted underline">{back.label}</Link>
    </div>
  );
}
