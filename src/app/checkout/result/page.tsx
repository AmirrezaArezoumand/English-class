import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { priceLabel } from "@/features/courses/labels";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "نتیجه‌ی پرداخت" };

const TEXT = {
  PAID: ["خرید انجام شد", "دوره به حساب شما اضافه شد."],
  CANCELED: ["پرداخت ناموفق بود", "دسترسی داده نشد. اگر مبلغی از حساب شما کم شده، بانک آن را برمی‌گرداند."],
  PENDING: ["پرداخت در حال بررسی است", "هنوز پاسخ درگاه را نگرفته‌ایم. اگر مبلغ کم شده و دوره باز نشد، با پشتیبانی تماس بگیرید."],
} as const;

export default async function ResultPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const user = await requireUser();
  const { order: id } = await searchParams;
  // Only the buyer can see an order.
  const order = id
    ? await getDb().order.findFirst({ where: { id, userId: user.id }, include: { items: { include: { course: true } }, payments: true } })
    : null;
  if (!order) notFound();
  const [title, text] = TEXT[order.status];
  const course = order.items[0].course;
  const refId = order.payments.find((p) => p.status === "VERIFIED")?.refId;

  return (
    <div className="container-page max-w-lg py-16">
      <div className="card space-y-4 p-6 text-center">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <p className="leading-8 text-muted">{text}</p>
        <p>{course.title} · {priceLabel(order.totalRial)}</p>
        {refId && <p className="text-sm">کد پیگیری: <bdi className="font-bold">{refId}</bdi></p>}
        <Link href={order.status === "CANCELED" ? `/checkout/${course.slug}` : `/courses/${course.slug}`} className="btn btn-primary">
          {order.status === "CANCELED" ? "تلاش دوباره" : "رفتن به دوره"}
        </Link>
      </div>
    </div>
  );
}
