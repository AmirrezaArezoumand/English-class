import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { readCertificateCode, scoreQuiz } from "./rules.ts";
import { courseProgress, issueCertificate, savePosition, submitAssignment, takeQuiz } from "./service.ts";

test("scores quizzes and reads certificate codes", () => {
  assert.equal(scoreQuiz([0, 1, 2], [0, 1, null]), 66);
  assert.equal(scoreQuiz([1, 1], [1, 1]), 100);
  assert.equal(readCertificateCode(" abcd-2345 ef "), "ABCD2345EF");
  assert.equal(readCertificateCode("ABCD2345E0"), null);
});

const url = process.env.TEST_DATABASE_URL;

describe("learning (needs TEST_DATABASE_URL)", { skip: !url }, () => {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  let userId = "";
  let courseId = "";
  let lessons: string[] = [];

  // This deletes rows: point TEST_DATABASE_URL at a throwaway database.
  async function clear() {
    await db.certificate.deleteMany();
    await db.lessonProgress.deleteMany();
    await db.quiz.deleteMany();
    await db.assignment.deleteMany();
    for (const table of [db.discountRedemption, db.payment, db.orderItem, db.order, db.enrollment, db.classRegistration, db.liveClass, db.course, db.teacherProfile, db.user]) {
      await (table as { deleteMany(): Promise<unknown> }).deleteMany();
    }
  }
  beforeEach(async () => {
    await clear();
    userId = (await db.user.create({ data: { phone: "09120000001" } })).id;
    const teacherId = (await db.teacherProfile.create({ data: { user: { create: { phone: "09129999999" } } } })).id;
    const course = await db.course.create({
      data: {
        slug: "c", title: "Course", summary: "s", description: "d", level: "A1", topic: "t", status: "PUBLISHED", teacherId,
        chapters: { create: { title: "ch", position: 1, lessons: { create: [{ title: "one", position: 1 }, { title: "two", position: 2 }] } } },
      },
      include: { chapters: { include: { lessons: { orderBy: { position: "asc" } } } } },
    });
    courseId = course.id;
    lessons = course.chapters[0].lessons.map((l) => l.id);
    await db.quiz.create({
      data: { lessonId: lessons[1], questions: { create: [0, 1, 2].map((n) => ({ text: `q${n}`, options: ["a", "b", "c"], correctIndex: n, position: n })) } },
    });
    await db.assignment.create({ data: { lessonId: lessons[0], prompt: "write" } });
  });
  after(async () => { await clear(); await db.$disconnect(); });

  const enroll = () => db.enrollment.create({ data: { userId, courseId } });
  const watch = (lessonId: string, positionSec: number) => savePosition(db, { userId, lessonId, positionSec, durationSec: 100 });
  const answer = (answers: number[]) => takeQuiz(db, { userId, lessonId: lessons[1], answers });
  const certify = () => issueCertificate(db, { userId, courseId, fullName: "  Sara   Ahmadi " });

  test("records nothing for someone who is not enrolled", async () => {
    assert.equal(await watch(lessons[0], 50), false);
    assert.equal(await answer([0, 1, 2]), null);
    assert.equal(await submitAssignment(db, { userId, lessonId: lessons[0], text: "x", fileKey: null }), "denied");
    assert.equal(await db.lessonProgress.count(), 0);
    assert.equal(await certify(), null);
  });

  test("keeps the position, completes at 90% and never un-completes", async () => {
    await enroll();
    await watch(lessons[0], 89);
    assert.equal((await courseProgress(db, userId, courseId)).percent, 0);
    await watch(lessons[0], 90);
    await watch(lessons[0], 5);
    const progress = await courseProgress(db, userId, courseId);
    assert.equal(progress.percent, 50);
    assert.equal(progress.nextLessonId, lessons[1]);
    assert.equal((await db.lessonProgress.findFirstOrThrow()).positionSec, 5);
  });

  test("gives one certificate only after all lessons and a passed quiz", async () => {
    await enroll();
    await watch(lessons[0], 100);
    await watch(lessons[1], 100);
    assert.deepEqual(await answer([0, 1, 0]), { score: 66, passed: false });
    assert.equal(await certify(), null);
    assert.deepEqual(await answer([0, 1, 2]), { score: 100, passed: true });
    const [first, second] = await Promise.all([certify(), certify()]);
    assert.ok(first && second);
    assert.equal(first.code, second.code);
    assert.equal(first.fullName, "Sara Ahmadi");
    await db.course.update({ where: { id: courseId }, data: { title: "Renamed" } });
    assert.equal((await certify())?.courseTitle, "Course");
  });

  test("lets a returned assignment be sent again, but not a graded one", async () => {
    await enroll();
    const send = (text: string, fileKey: string | null = null) => submitAssignment(db, { userId, lessonId: lessons[0], text, fileKey });
    assert.deepEqual(await send("first", "k1"), { replacedFile: null });
    await db.submission.updateMany({ data: { state: "RETURNED", feedback: "again" } });
    assert.deepEqual(await send("second", "k2"), { replacedFile: "k1" });
    assert.equal((await db.submission.findFirstOrThrow()).feedback, null);
    await db.submission.updateMany({ data: { state: "GRADED" } });
    assert.equal(await send("third"), "graded");
    assert.equal(await db.submission.count(), 1);
  });
});
