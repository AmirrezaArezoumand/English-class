"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { toEnglishDigits } from "@/features/auth/phone";
import { requireRole } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { removeFiles } from "@/services/storage";

const id = z.string().min(1).max(40);
const done = () => revalidatePath("/admin", "layout");

export async function savePassScore(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const lessonId = id.parse(form.get("lessonId"));
  const passScore = Number(toEnglishDigits(String(form.get("passScore"))));
  if (!Number.isInteger(passScore) || passScore < 1 || passScore > 100) return "نمره‌ی قبولی بین ۱ تا ۱۰۰ است.";
  await getDb().quiz.upsert({ where: { lessonId }, update: { passScore }, create: { lessonId, passScore } });
  done();
  return "ذخیره شد.";
}

export async function addQuestion(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const lessonId = id.parse(form.get("lessonId"));
  const text = String(form.get("text") ?? "").trim();
  const chosen = Number(form.get("correct"));
  // Empty boxes are dropped, so the correct answer is followed by its text, not its number.
  const typed = [0, 1, 2, 3].map((i) => String(form.get(`option${i}`) ?? "").trim());
  const options = typed.filter(Boolean);
  if (!text || text.length > 500 || options.length < 2 || options.some((o) => o.length > 200)) {
    return "متن سؤال و دست‌کم دو گزینه لازم است.";
  }
  if (!typed[chosen]) return "گزینه‌ی درست را انتخاب کنید.";
  const correctIndex = typed.slice(0, chosen).filter(Boolean).length;

  const db = getDb();
  const quiz = await db.quiz.upsert({ where: { lessonId }, update: {}, create: { lessonId } });
  const last = await db.question.aggregate({ where: { quizId: quiz.id }, _max: { position: true } });
  await db.question.create({ data: { quizId: quiz.id, text, options, correctIndex, position: (last._max.position ?? 0) + 1 } });
  done();
  return "سؤال اضافه شد.";
}

export async function deleteQuestion(form: FormData) {
  await requireRole("ADMIN");
  await getDb().question.delete({ where: { id: id.parse(form.get("questionId")) } });
  done();
}

export async function saveAssignment(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const lessonId = id.parse(form.get("lessonId"));
  const prompt = String(form.get("prompt") ?? "").trim();
  if (!prompt || prompt.length > 2000) return "صورت تکلیف را بنویسید.";
  await getDb().assignment.upsert({ where: { lessonId }, update: { prompt }, create: { lessonId, prompt } });
  done();
  return "ذخیره شد.";
}

export async function deleteAssignment(form: FormData) {
  await requireRole("ADMIN");
  const lessonId = id.parse(form.get("lessonId"));
  const files = await getDb().submission.findMany({ where: { assignment: { lessonId } }, select: { fileKey: true } });
  await getDb().assignment.delete({ where: { lessonId } });
  await removeFiles(files.map((f) => f.fileKey));
  done();
}

export async function reviewSubmission(form: FormData) {
  await requireRole("ADMIN");
  const state = z.enum(["GRADED", "RETURNED"]).parse(form.get("state"));
  const feedback = String(form.get("feedback") ?? "").trim().slice(0, 2000) || null;
  await getDb().submission.update({ where: { id: id.parse(form.get("submissionId")) }, data: { state, feedback } });
  done();
}
