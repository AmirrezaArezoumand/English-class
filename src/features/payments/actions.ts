"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { getPaymentEnv } from "@/lib/env";
import { getGateway } from "@/services/payment";
import { startCheckout, type Product } from "./checkout";

export async function pay(form: FormData) {
  const user = await requireUser();
  const code = String(form.get("code") ?? "").slice(0, 40);
  const classId = String(form.get("classId") ?? "");

  let product: Product;
  let page: string;
  if (classId) {
    product = { liveClassId: classId };
    page = `/checkout/class/${encodeURIComponent(classId)}`;
  } else {
    const course = await getDb().course.findUnique({ where: { slug: String(form.get("slug") ?? "") } });
    if (!course) redirect("/courses");
    product = { courseId: course.id };
    page = `/checkout/${encodeURIComponent(course.slug)}`;
  }

  const result = await startCheckout(
    { db: getDb(), gateway: getGateway },
    { ...product, userId: user.id, code, callbackUrl: new URL("/api/payments/callback", getPaymentEnv().APP_ORIGIN).href },
  );
  if (result.kind === "redirect") redirect(result.url);
  if (result.kind === "free") redirect(`/checkout/result?order=${result.orderId}`);
  redirect(`${page}?${new URLSearchParams({ code, error: result.reason })}`);
}
