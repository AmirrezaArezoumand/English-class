"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/features/auth/session";
import { tomanToRial } from "@/features/courses/rules";
import { getDb } from "@/lib/db";
import { parseTehran } from "@/lib/jalali";
import { meetingUrl } from "@/lib/url";
import { toEnglishDigits } from "@/features/auth/phone";

const count = (max: number) => z.string().transform((v) => Number(toEnglishDigits(v))).pipe(z.number().int().min(1).max(max));
const schema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500),
  duration: count(600),
  capacity: count(1000),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

export async function saveClass(_: string, form: FormData): Promise<string> {
  const admin = await requireRole("ADMIN");
  const data = schema.safeParse(Object.fromEntries(form));
  if (!data.success) return "عنوان، مدت و ظرفیت را بررسی کنید.";
  const startsAt = parseTehran(String(form.get("date")), String(form.get("time")));
  if (!startsAt) return "تاریخ را مثل ۱۴۰۵/۱۰/۱۵ و ساعت را مثل ۱۸:۳۰ بنویسید.";
  const priceRial = tomanToRial(String(form.get("price") || "0"));
  if (priceRial === null) return "قیمت درست نیست.";
  const url = meetingUrl(String(form.get("meetingUrl") ?? ""));
  if (url === undefined) return "لینک جلسه باید با https شروع شود.";

  const { title, description, duration, capacity, status } = data.data;
  const values = { title, description, durationMin: duration, capacity, status, startsAt, priceRial, meetingUrl: url };
  const id = String(form.get("id") ?? "");
  if (id) {
    await getDb().liveClass.update({ where: { id }, data: values });
    revalidatePath("/admin/classes");
    return "ذخیره شد.";
  }
  const teacher = await getDb().teacherProfile.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });
  await getDb().liveClass.create({ data: { ...values, teacherId: teacher.id } });
  redirect("/admin/classes");
}
