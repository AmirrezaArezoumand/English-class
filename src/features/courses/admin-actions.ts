"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { normalizePhone } from "@/features/auth/phone";
import { requireRole } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { removeFiles } from "@/services/storage";
import { tomanToRial } from "./rules";

const text = (max: number) => z.string().trim().min(1).max(max);
const id = z.string().min(1).max(40);
const courseSchema = z.object({
  title: text(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(60),
  summary: text(200),
  description: text(5000),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  topic: text(40),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

const done = () => revalidatePath("/admin/courses", "layout");

export async function saveCourse(_: string, form: FormData): Promise<string> {
  const admin = await requireRole("ADMIN");
  const data = courseSchema.safeParse(Object.fromEntries(form));
  const priceRial = tomanToRial(String(form.get("price") ?? ""));
  if (!data.success || priceRial === null) {
    return "همه‌ی فیلدها را درست پر کنید. نشانی فقط حروف کوچک انگلیسی، عدد و خط تیره است.";
  }
  const db = getDb();
  const courseId = String(form.get("id") ?? "");
  const clash = await db.course.findUnique({ where: { slug: data.data.slug } });
  if (clash && clash.id !== courseId) return "این نشانی برای دوره‌ی دیگری استفاده شده است.";

  if (courseId) {
    await db.course.update({ where: { id: courseId }, data: { ...data.data, priceRial } });
    done();
    return "ذخیره شد.";
  }
  const teacher = await db.teacherProfile.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });
  const course = await db.course.create({ data: { ...data.data, priceRial, teacherId: teacher.id } });
  redirect(`/admin/courses/${course.id}`);
}

export async function addChapter(form: FormData) {
  await requireRole("ADMIN");
  const courseId = id.parse(form.get("courseId"));
  const title = text(120).safeParse(form.get("title"));
  if (!title.success) return;
  const db = getDb();
  const last = await db.chapter.aggregate({ where: { courseId }, _max: { position: true } });
  await db.chapter.create({ data: { courseId, title: title.data, position: (last._max.position ?? 0) + 1 } });
  done();
}

export async function addLesson(form: FormData) {
  await requireRole("ADMIN");
  const chapterId = id.parse(form.get("chapterId"));
  const title = text(120).safeParse(form.get("title"));
  if (!title.success) return;
  const db = getDb();
  const last = await db.lesson.aggregate({ where: { chapterId }, _max: { position: true } });
  await db.lesson.create({
    data: { chapterId, title: title.data, isFree: form.get("isFree") === "on", position: (last._max.position ?? 0) + 1 },
  });
  done();
}

export async function deleteLesson(form: FormData) {
  await requireRole("ADMIN");
  const lessonId = id.parse(form.get("lessonId"));
  const submitted = await submissionFiles({ lessonId });
  const lesson = await getDb().lesson.delete({ where: { id: lessonId } });
  await removeFiles([lesson.videoKey, ...submitted]);
  done();
}

export async function deleteChapter(form: FormData) {
  await requireRole("ADMIN");
  const chapterId = id.parse(form.get("chapterId"));
  const submitted = await submissionFiles({ lesson: { chapterId } });
  const chapter = await getDb().chapter.delete({ where: { id: chapterId }, include: { lessons: true } });
  await removeFiles([...chapter.lessons.map((lesson) => lesson.videoKey), ...submitted]);
  done();
}

/** Read before deleting: the database rows disappear with the lesson. */
async function submissionFiles(assignment: { lessonId: string } | { lesson: { chapterId: string } }) {
  const rows = await getDb().submission.findMany({ where: { assignment }, select: { fileKey: true } });
  return rows.map((row) => row.fileKey);
}

/** Manual access, until online payment arrives. */
export async function grantAccess(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const courseId = id.parse(form.get("courseId"));
  const phone = normalizePhone(String(form.get("phone") ?? ""));
  const db = getDb();
  const user = phone ? await db.user.findUnique({ where: { phone } }) : null;
  if (!user) return "کاربری با این شماره پیدا نشد. باید یک‌بار وارد سایت شده باشد.";
  await db.enrollment.upsert({ where: { userId_courseId: { userId: user.id, courseId } }, update: {}, create: { userId: user.id, courseId } });
  done();
  return "دسترسی داده شد.";
}
