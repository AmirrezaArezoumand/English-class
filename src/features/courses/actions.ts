"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { getDb } from "@/lib/db";

export async function enrollFree(form: FormData) {
  const user = await requireUser();
  const course = await getDb().course.findFirst({
    where: { id: String(form.get("courseId")), status: "PUBLISHED", priceRial: 0n },
  });
  if (!course) return;
  await getDb().enrollment.upsert({
    where: { userId_courseId: { userId: user.id, courseId: course.id } },
    update: {},
    create: { userId: user.id, courseId: course.id },
  });
  redirect(`/courses/${course.slug}`);
}
