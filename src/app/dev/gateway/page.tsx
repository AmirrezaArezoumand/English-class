import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { priceLabel } from "@/features/courses/labels";
import { mockAllowed } from "@/services/payment";

export const metadata: Metadata = { title: "درگاه آزمایشی", robots: { index: false } };

/** Stands in for the bank while developing. It does not exist in production. */
export default async function MockGatewayPage({ searchParams }: { searchParams: Promise<{ authority?: string }> }) {
  if (!mockAllowed()) notFound();
  const { authority = "" } = await searchParams;
  const payment = await getDb().payment.findUnique({ where: { gateway_authority: { gateway: "mock", authority } } });
  if (!payment) notFound();
  const back = (status: string) => `/api/payments/callback?Authority=${encodeURIComponent(authority)}&Status=${status}`;

  return (
    <div className="container-page max-w-md py-16">
      <div className="card space-y-4 p-6 text-center">
        <h1 className="text-xl font-extrabold">درگاه آزمایشی</h1>
        <p className="text-muted">پولی جابه‌جا نمی‌شود.</p>
        <p className="text-2xl font-black">{priceLabel(payment.amountRial)}</p>
        {/* Plain links: this must be a full page load, like returning from a bank. */}
        <a href={back("OK")} className="btn btn-primary w-full">پرداخت موفق</a>
        <a href={back("NOK")} className="btn btn-secondary w-full">انصراف</a>
      </div>
    </div>
  );
}
