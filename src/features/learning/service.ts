import { randomInt } from "node:crypto";
import type { PrismaClient } from "../../generated/prisma/client.ts";
import { certificateCode, isWatched, percent, scoreQuiz } from "./rules.ts";

type Db = PrismaClient;

/** Progress, attempts and submissions are recorded only for enrolled students. */
export async function enrolledLesson(db: Db, userId: string, lessonId: string) {
  const lesson = await db.lesson.findUnique({ where: { id: lessonId }, include: { chapter: { include: { course: true } } } });
  if (!lesson || lesson.chapter.course.status === "DRAFT") return null;
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: lesson.chapter.courseId } },
  });
  return enrollment ? lesson : null;
}

export async function savePosition(db: Db, input: { userId: string; lessonId: string; positionSec: number; durationSec: number }) {
  const { userId, lessonId } = input;
  const positionSec = Math.floor(input.positionSec);
  if (!Number.isFinite(positionSec) || positionSec < 0 || positionSec > 24 * 3600) return false;
  if (!(await enrolledLesson(db, userId, lessonId))) return false;

  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    update: { positionSec },
    create: { userId, lessonId, positionSec },
  });
  // Completion is set once; watching again from the start does not undo it.
  if (isWatched(positionSec, input.durationSec)) await markComplete(db, userId, lessonId);
  return true;
}

export async function markComplete(db: Db, userId: string, lessonId: string) {
  if (!(await enrolledLesson(db, userId, lessonId))) return false;
  // createMany with skipDuplicates is safe when two requests arrive together; an empty upsert is not.
  await db.lessonProgress.createMany({ data: { userId, lessonId }, skipDuplicates: true });
  await db.lessonProgress.updateMany({ where: { userId, lessonId, completedAt: null }, data: { completedAt: new Date() } });
  return true;
}

export async function takeQuiz(db: Db, input: { userId: string; lessonId: string; answers: (number | null)[] }) {
  if (!(await enrolledLesson(db, input.userId, input.lessonId))) return null;
  const quiz = await db.quiz.findUnique({ where: { lessonId: input.lessonId }, include: { questions: { orderBy: { position: "asc" } } } });
  if (!quiz || quiz.questions.length === 0) return null;
  const answers = quiz.questions.map((_, i) => input.answers[i] ?? null);
  const score = scoreQuiz(quiz.questions.map((q) => q.correctIndex), answers);
  await db.quizAttempt.create({ data: { quizId: quiz.id, userId: input.userId, answers, score } });
  return { score, passed: score >= quiz.passScore };
}

export async function submitAssignment(db: Db, input: { userId: string; lessonId: string; text: string | null; fileKey: string | null }) {
  const { userId, text, fileKey } = input;
  if (!text && !fileKey) return "empty" as const;
  if (!(await enrolledLesson(db, userId, input.lessonId))) return "denied" as const;
  const assignment = await db.assignment.findUnique({ where: { lessonId: input.lessonId } });
  if (!assignment) return "denied" as const;

  const where = { assignmentId_userId: { assignmentId: assignment.id, userId } };
  const old = await db.submission.findUnique({ where });
  if (old?.state === "GRADED") return "graded" as const;
  await db.submission.upsert({
    where,
    create: { assignmentId: assignment.id, userId, text, fileKey },
    update: { text, fileKey, state: "SUBMITTED", feedback: null, createdAt: new Date() },
  });
  return { replacedFile: old?.fileKey && old.fileKey !== fileKey ? old.fileKey : null };
}

/** A lesson is done when watched; a course is done when every lesson is done and every quiz passed. */
export async function courseProgress(db: Db, userId: string, courseId: string) {
  const lessons = await db.lesson.findMany({
    where: { chapter: { courseId } },
    orderBy: [{ chapter: { position: "asc" } }, { position: "asc" }],
    include: {
      progress: { where: { userId } },
      quiz: { include: { attempts: { where: { userId } }, _count: { select: { questions: true } } } },
    },
  });
  const done = new Set(lessons.filter((l) => l.progress[0]?.completedAt).map((l) => l.id));
  // A quiz without questions cannot be taken, so it cannot block anyone.
  const quizzes = lessons.flatMap((l) => (l.quiz && l.quiz._count.questions > 0 ? [l.quiz] : []));
  const passed = quizzes.filter((q) => q.attempts.some((a) => a.score >= q.passScore)).length;
  return {
    done,
    lessons: lessons.length,
    percent: percent(done.size, lessons.length),
    quizzes: quizzes.length,
    passed,
    complete: lessons.length > 0 && done.size === lessons.length && passed === quizzes.length,
    /** Where "continue" should go. */
    nextLessonId: lessons.find((l) => !done.has(l.id))?.id ?? lessons[0]?.id ?? null,
  };
}

export async function issueCertificate(db: Db, input: { userId: string; courseId: string; fullName: string }) {
  const { userId, courseId } = input;
  const where = { userId_courseId: { userId, courseId } };
  const existing = await db.certificate.findUnique({ where });
  if (existing) return existing;

  const fullName = input.fullName.replace(/\s+/g, " ").trim();
  if (fullName.length < 3 || fullName.length > 60) return null;
  const enrollment = await db.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } } });
  if (!enrollment || !(await courseProgress(db, userId, courseId)).complete) return null;

  const course = await db.course.findUniqueOrThrow({ where: { id: courseId } });
  await db.user.update({ where: { id: userId }, data: { fullName } });
  // Two quick clicks end up with the same certificate.
  await db.certificate.createMany({
    data: { userId, courseId, fullName, courseTitle: course.title, code: certificateCode(randomInt) },
    skipDuplicates: true,
  });
  return db.certificate.findUnique({ where });
}
