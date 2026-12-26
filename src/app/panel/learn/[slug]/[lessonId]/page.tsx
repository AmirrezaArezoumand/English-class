import { CheckCircle2, Circle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { canWatch } from "@/features/courses/rules";
import { completeLesson } from "@/features/learning/actions";
import { AssignmentForm } from "@/features/learning/assignment-form";
import { LessonPlayer } from "@/features/learning/lesson-player";
import { ProgressBar } from "@/features/learning/progress-bar";
import { QuizForm } from "@/features/learning/quiz-form";
import { courseProgress } from "@/features/learning/service";
import { getDb } from "@/lib/db";
import { getStorage } from "@/services/storage";

export const metadata: Metadata = { title: "پخش درس" };

const SUBMISSION_LABELS = { SUBMITTED: "در انتظار تصحیح", GRADED: "تصحیح شد", RETURNED: "برای اصلاح برگشت خورد" } as const;

export default async function LessonPage({ params }: { params: Promise<{ slug: string; lessonId: string }> }) {
  const user = await requireUser();
  const { slug, lessonId } = await params;
  const db = getDb();
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      chapter: { include: { course: true } },
      quiz: { include: { questions: { orderBy: { position: "asc" }, select: { id: true, text: true, options: true } } } },
      assignment: { include: { submissions: { where: { userId: user.id } } } },
      progress: { where: { userId: user.id } },
    },
  });
  const course = lesson?.chapter.course;
  if (!lesson || !course || course.slug !== slug) notFound();

  const isEnrolled = Boolean(await db.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } }));
  const allowed = canWatch({ isAdmin: user.role === "ADMIN", isEnrolled, isFreeLesson: lesson.isFree, courseStatus: course.status });
  if (!allowed) redirect(`/courses/${course.slug}`);

  // Signed only after the access check. Long enough to finish watching one lesson.
  const src = lesson.videoKey ? await getStorage().signedUrl(lesson.videoKey, 2 * 3600) : null;
  const progress = isEnrolled ? await courseProgress(db, user.id, course.id) : null;
  const saved = lesson.progress[0];
  const submission = lesson.assignment?.submissions[0];
  const siblings = await db.lesson.findMany({
    where: { chapter: { courseId: course.id } },
    orderBy: [{ chapter: { position: "asc" } }, { position: "asc" }],
    select: { id: true, title: true },
  });
  const next = siblings[siblings.findIndex((l) => l.id === lesson.id) + 1];

  return (
    <div className="container-page max-w-4xl space-y-6 py-8">
      <Link href={`/courses/${course.slug}`} className="text-sm text-muted underline">{course.title}</Link>
      <h1 className="text-2xl font-extrabold">{lesson.title}</h1>
      {src ? (
        <LessonPlayer key={lesson.id} src={src} lessonId={lesson.id} startAt={saved?.positionSec ?? 0} record={isEnrolled} />
      ) : (
        <p className="card p-6 text-muted">ویدیوی این درس هنوز آماده نیست.</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {!isEnrolled ? (
          <p className="text-sm text-muted">برای ثبت پیشرفت، آزمون و تکلیف باید در دوره ثبت‌نام کنید.</p>
        ) : saved?.completedAt ? (
          <p className="flex items-center gap-2 font-bold text-accent"><CheckCircle2 aria-hidden className="size-5" />این درس را تمام کرده‌اید</p>
        ) : (
          <form action={completeLesson}>
            <input type="hidden" name="lessonId" value={lesson.id} />
            <button className="btn btn-secondary">این درس را تمام کردم</button>
          </form>
        )}
        {next && <Link href={`/panel/learn/${course.slug}/${next.id}`} className="btn btn-primary">درس بعد</Link>}
      </div>

      {isEnrolled && lesson.quiz && lesson.quiz.questions.length > 0 && (
        <section className="card space-y-4 p-5">
          <h2 className="section-title">آزمون درس</h2>
          <p className="text-sm text-muted">نمره‌ی قبولی {lesson.quiz.passScore.toLocaleString("fa-IR")} از ۱۰۰. هر چند بار خواستید می‌توانید دوباره آزمون بدهید.</p>
          <QuizForm
            key={lesson.id}
            lessonId={lesson.id}
            questions={lesson.quiz.questions.map((q) => ({ ...q, options: q.options as string[] }))}
          />
        </section>
      )}

      {isEnrolled && lesson.assignment && (
        <section className="card space-y-4 p-5">
          <h2 className="section-title">تکلیف</h2>
          <p className="whitespace-pre-line leading-8" dir="auto">{lesson.assignment.prompt}</p>
          {submission && <p className="text-sm font-bold text-accent">{SUBMISSION_LABELS[submission.state]}</p>}
          {submission?.feedback && <p className="whitespace-pre-line rounded-2xl border border-line p-4 text-sm leading-7" dir="auto">{submission.feedback}</p>}
          {submission?.state === "GRADED" ? (
            submission.text && <p className="whitespace-pre-line text-muted" dir="auto">{submission.text}</p>
          ) : (
            <AssignmentForm key={lesson.id} lessonId={lesson.id} text={submission?.text ?? ""} fileKey={submission?.fileKey ?? ""} />
          )}
        </section>
      )}

      {progress && (
        <section className="card space-y-3 p-5">
          <ProgressBar value={progress.percent} label={`پیشرفت دوره`} />
          <ul>
            {siblings.map((item) => (
              <li key={item.id} className="border-t border-line first:border-t-0">
                <Link href={`/panel/learn/${course.slug}/${item.id}`} aria-current={item.id === lesson.id ? "page" : undefined} className="flex min-h-12 items-center gap-3 aria-[current]:font-extrabold aria-[current]:text-accent">
                  {progress.done.has(item.id) ? <CheckCircle2 aria-label="تمام شده" className="size-5 text-accent" /> : <Circle aria-hidden className="size-5 text-muted" />}
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
          {progress.complete && <Link href={`/panel/certificate/${course.id}`} className="btn btn-primary">گواهی دوره</Link>}
        </section>
      )}
    </div>
  );
}
