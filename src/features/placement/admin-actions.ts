"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { parseTehran } from "@/lib/jalali";
import { meetingUrl } from "@/lib/url";

export async function addSlot(_: string, form: FormData): Promise<string> {
  const admin = await requireRole("ADMIN");
  const startsAt = parseTehran(String(form.get("date")), String(form.get("time")));
  if (!startsAt || startsAt <= new Date()) return "یک تاریخ و ساعت در آینده بنویسید؛ مثل ۱۴۰۵/۱۰/۱۵ و ۱۸:۳۰.";
  const url = meetingUrl(String(form.get("meetingUrl") ?? ""));
  if (url === undefined) return "لینک جلسه باید با https شروع شود.";
  const teacher = await getDb().teacherProfile.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });
  await getDb().interviewSlot.upsert({
    where: { teacherId_startsAt: { teacherId: teacher.id, startsAt } },
    update: { meetingUrl: url },
    create: { teacherId: teacher.id, startsAt, meetingUrl: url },
  });
  revalidatePath("/admin/placement");
  return "زمان ثبت شد.";
}

export async function removeSlot(form: FormData) {
  await requireRole("ADMIN");
  // A booked time cannot be removed from under the student.
  await getDb().interviewSlot.deleteMany({ where: { id: String(form.get("id")), request: null } });
  revalidatePath("/admin/placement");
}

const resultSchema = z.object({
  id: z.string(),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  recommendedSlug: z.string().max(80),
  teacherNote: z.string().trim().max(2000),
});

export async function saveResult(form: FormData) {
  await requireRole("ADMIN");
  const { id, level, recommendedSlug, teacherNote } = resultSchema.parse(Object.fromEntries(form));
  await getDb().placementRequest.update({
    where: { id },
    data: { level, recommendedSlug: recommendedSlug || null, teacherNote: teacherNote || null, state: "COMPLETED" },
  });
  revalidatePath("/admin/placement");
}
