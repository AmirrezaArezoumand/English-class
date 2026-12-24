"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/features/auth/session";
import { tomanToRial } from "@/features/courses/rules";
import { getDb } from "@/lib/db";
import { getGateway } from "@/services/payment";
import { settlePayment } from "./checkout";
import { normalizeCode } from "./pricing";

const codeSchema = z.object({
  code: z.string().transform(normalizeCode).pipe(z.string().regex(/^[A-Z0-9_-]{3,40}$/)),
  type: z.enum(["PERCENT", "AMOUNT"]),
  days: z.string().regex(/^\d{0,4}$/),
  maxUses: z.string().regex(/^\d{0,6}$/),
});

export async function createDiscount(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const data = codeSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return "کد فقط حروف انگلیسی و عدد است (۳ تا ۴۰ نویسه). مهلت و سقف را با عدد انگلیسی بنویسید.";
  const { code, type, days, maxUses } = data.data;
  const amount = tomanToRial(String(form.get("value") ?? ""));
  // tomanToRial multiplies by ten; a percentage is the plain number.
  const value = amount === null ? null : type === "PERCENT" ? amount / 10n : amount;
  if (value === null || value <= 0n || (type === "PERCENT" && value > 100n)) return "مقدار تخفیف درست نیست.";
  if (await getDb().discountCode.findUnique({ where: { code } })) return "این کد قبلاً ساخته شده است.";
  await getDb().discountCode.create({
    data: {
      code,
      type,
      value,
      endsAt: Number(days) > 0 ? new Date(Date.now() + Number(days) * 86_400_000) : null,
      maxUses: Number(maxUses) > 0 ? Number(maxUses) : null,
    },
  });
  revalidatePath("/admin/discounts");
  return `کد ${code} ساخته شد.`;
}

export async function endDiscount(form: FormData) {
  await requireRole("ADMIN");
  await getDb().discountCode.update({ where: { id: String(form.get("id")) }, data: { endsAt: new Date() } });
  revalidatePath("/admin/discounts");
}

/** Asks the gateway again, for buyers who never made it back to the site. */
export async function recheckPayment(form: FormData) {
  await requireRole("ADMIN");
  await settlePayment({ db: getDb(), gateway: getGateway }, { authority: String(form.get("authority")), canceled: false });
  revalidatePath("/admin/orders");
}
