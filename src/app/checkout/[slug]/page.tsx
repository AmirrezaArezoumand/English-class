import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { CheckoutSummary } from "@/features/payments/summary";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "تکمیل خرید" };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ code?: string; error?: string }> };

export default async function CheckoutPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { slug } = await params;
  const course = await getDb().course.findUnique({ where: { slug } });
  if (!course || course.status !== "PUBLISHED" || course.priceRial === 0n) notFound();
  const owned = await getDb().enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } });
  if (owned) redirect(`/courses/${course.slug}`);

  return (
    <CheckoutSummary
      userId={user.id}
      title={course.title}
      priceRial={course.priceRial}
      query={await searchParams}
      target={{ slug: course.slug }}
      back={{ href: `/courses/${course.slug}`, label: "بازگشت به دوره" }}
      payLabel="دریافت دوره"
    />
  );
}
