"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/features/auth/session";
import { checkUpload, UPLOAD_KINDS } from "@/features/courses/rules";
import { getDb } from "@/lib/db";
import { getStorage, removeFiles } from "@/services/storage";
import { enrolledLesson, issueCertificate, markComplete, savePosition, submitAssignment, takeQuiz } from "./service";

const id = z.string().min(1).max(40);
const refresh = () => {
  revalidatePath("/panel", "layout");
};

export async function saveProgress(lessonId: string, positionSec: number, durationSec: number) {
  const user = await requireUser();
  await savePosition(getDb(), { userId: user.id, lessonId: id.parse(lessonId), positionSec, durationSec });
}

export async function completeLesson(form: FormData) {
  const user = await requireUser();
  await markComplete(getDb(), user.id, id.parse(form.get("lessonId")));
  refresh();
}

export type QuizResult = { message: string; passed?: boolean };

export async function submitQuiz(_: QuizResult, form: FormData): Promise<QuizResult> {
  const user = await requireUser();
  const lessonId = id.parse(form.get("lessonId"));
  const count = Math.min(Number(form.get("count")) || 0, 100);
  const answers = Array.from({ length: count }, (_, i) => {
    const value = form.get(`q${i}`);
    return value === null ? null : Number(value);
  });
  const result = await takeQuiz(getDb(), { userId: user.id, lessonId, answers });
  if (!result) return { message: "آزمون در دسترس نیست." };
  refresh();
  return {
    passed: result.passed,
    message: `نمره‌ی شما ${result.score.toLocaleString("fa-IR")} از ۱۰۰ است. ${result.passed ? "قبول شدید." : "به نمره‌ی قبولی نرسیدید؛ دوباره تلاش کنید."}`,
  };
}

/** Every key sits under the student's own folder; the server never accepts any other. */
const folder = (lessonId: string, userId: string) => `submissions/${lessonId}/${userId}/`;

async function ownFolder(lessonId: string) {
  const user = await requireUser();
  const lesson = await enrolledLesson(getDb(), user.id, id.parse(lessonId));
  return lesson && { user, prefix: folder(lesson.id, user.id) };
}

export async function startSubmissionUpload(lessonId: string, type: string, size: number) {
  const own = await ownFolder(lessonId);
  const checked = checkUpload("submission", type, size);
  if (!own || !checked) return null;
  const key = `${own.prefix}${randomUUID()}.${checked.extension}`;
  return { key, ...(await getStorage().startUpload(key, type, checked.partCount)) };
}

const finished = z.object({
  key: z.string().max(200),
  uploadId: z.string(),
  parts: z.array(z.object({ partNumber: z.number().int().positive(), etag: z.string() })).min(1).max(5),
});

export async function finishSubmissionUpload(lessonId: string, result: z.infer<typeof finished>) {
  const own = await ownFolder(lessonId);
  const { key, uploadId, parts } = finished.parse(result);
  if (!own || !key.startsWith(own.prefix)) return false;
  const { size } = await getStorage().completeUpload(key, uploadId, parts);
  if (size <= UPLOAD_KINDS.submission.maxBytes) return true;
  await removeFiles([key]);
  return false;
}

export async function cancelSubmissionUpload(lessonId: string, key: string, uploadId: string) {
  const own = await ownFolder(lessonId);
  if (own && key.startsWith(own.prefix)) await getStorage().abortUpload(key, uploadId);
}

export async function sendAssignment(_: string, form: FormData): Promise<string> {
  const user = await requireUser();
  const lessonId = id.parse(form.get("lessonId"));
  const text = String(form.get("text") ?? "").trim().slice(0, 5000) || null;
  const fileKey = String(form.get("fileKey") ?? "") || null;
  if (fileKey) {
    const size = fileKey.startsWith(folder(lessonId, user.id)) ? await getStorage().size(fileKey) : null;
    if (size === null || size > UPLOAD_KINDS.submission.maxBytes) return "فایل پیدا نشد؛ دوباره آپلود کنید.";
  }
  const result = await submitAssignment(getDb(), { userId: user.id, lessonId, text, fileKey });
  if (result === "empty") return "متن بنویسید یا فایل بفرستید.";
  if (result === "denied") return "امکان ارسال تکلیف برای این درس وجود ندارد.";
  if (result === "graded") return "این تکلیف تصحیح شده و دیگر تغییر نمی‌کند.";
  await removeFiles([result.replacedFile]);
  refresh();
  return "تکلیف ارسال شد.";
}

export async function requestCertificate(_: string, form: FormData): Promise<string> {
  const user = await requireUser();
  const courseId = id.parse(form.get("courseId"));
  const certificate = await issueCertificate(getDb(), { userId: user.id, courseId, fullName: String(form.get("fullName") ?? "") });
  if (!certificate) return "نام کامل (۳ تا ۶۰ حرف) بنویسید و مطمئن شوید همه‌ی درس‌ها و آزمون‌ها تمام شده‌اند.";
  refresh();
  redirect(`/panel/certificate/${courseId}`);
}
