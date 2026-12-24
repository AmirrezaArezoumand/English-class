"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { getPaymentEnv } from "@/lib/env";
import { getGateway } from "@/services/payment";
import { startCheckout } from "./checkout";

export async function pay(form: FormData) {
  const user = await requireUser();
  const slug = String(form.get("slug") ?? "");
  const code = String(form.get("code") ?? "").slice(0, 40);
  const course = await getDb().course.findUnique({ where: { slug } });
  if (!course) redirect("/courses");

  const result = await startCheckout(
    { db: getDb(), gateway: getGateway },
    { userId: user.id, courseId: course.id, code, callbackUrl: new URL("/api/payments/callback", getPaymentEnv().APP_ORIGIN).href },
  );
  if (result.kind === "redirect") redirect(result.url);
  if (result.kind === "free") redirect(`/checkout/result?order=${result.orderId}`);
  redirect(`/checkout/${encodeURIComponent(course.slug)}?${new URLSearchParams({ code, error: result.reason })}`);
}
