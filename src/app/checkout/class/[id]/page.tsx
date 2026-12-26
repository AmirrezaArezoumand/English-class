import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { CheckoutSummary } from "@/features/payments/summary";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "ثبت‌نام کلاس" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ code?: string; error?: string }> };

export default async function ClassCheckoutPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const live = await getDb().liveClass.findUnique({ where: { id } });
  if (!live || live.status !== "PUBLISHED" || live.priceRial === 0n || live.startsAt <= new Date()) notFound();
  const mine = await getDb().classRegistration.findUnique({ where: { classId_userId: { classId: id, userId: user.id } } });
  if (mine?.state === "CONFIRMED" || mine?.state === "REVIEW") redirect("/panel");

  return (
    <CheckoutSummary
      userId={user.id}
      title={live.title}
      priceRial={live.priceRial}
      query={await searchParams}
      target={{ classId: live.id }}
      back={{ href: "/classes", label: "بازگشت به برنامه‌ی کلاس‌ها" }}
      payLabel="ثبت‌نام"
    />
  );
}
