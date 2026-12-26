import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/features/auth/session";
import { deleteAssignment, deleteQuestion } from "@/features/learning/admin-actions";
import { DEFAULT_PASS_SCORE } from "@/features/learning/rules";
import { getDb } from "@/lib/db";
import { AssignmentEditor, PassScoreForm, QuestionForm } from "./forms";

export const metadata: Metadata = { title: "آزمون و تکلیف درس" };

export default async function LessonAdminPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("ADMIN");
  const lesson = await getDb().lesson.findUnique({
    where: { id: (await params).id },
    include: { chapter: true, quiz: { include: { questions: { orderBy: { position: "asc" } } } }, assignment: true },
  });
  if (!lesson) notFound();

  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <Link href={`/admin/courses/${lesson.chapter.courseId}`} className="text-sm text-muted underline">بازگشت به دوره</Link>
      <h1 className="text-2xl font-extrabold">{lesson.title}</h1>

      <section className="card space-y-4 p-5">
        <h2 className="section-title">آزمون</h2>
        <PassScoreForm lessonId={lesson.id} passScore={lesson.quiz?.passScore ?? DEFAULT_PASS_SCORE} />
        <ol className="space-y-3">
          {lesson.quiz?.questions.map((question) => (
            <li key={question.id} className="space-y-1 border-t border-line pt-3">
              <p className="font-bold" dir="auto">{question.text}</p>
              <ul className="text-sm text-muted">
                {(question.options as string[]).map((option, i) => (
                  <li key={i} dir="auto" className={i === question.correctIndex ? "font-bold text-accent" : ""}>
                    {i === question.correctIndex ? "✓ " : "• "}{option}
                  </li>
                ))}
              </ul>
              <form action={deleteQuestion}>
                <input type="hidden" name="questionId" value={question.id} />
                <button className="min-h-11 text-sm text-accent underline">حذف سؤال</button>
              </form>
            </li>
          ))}
        </ol>
        <QuestionForm lessonId={lesson.id} />
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="section-title">تکلیف</h2>
        <AssignmentEditor lessonId={lesson.id} prompt={lesson.assignment?.prompt ?? ""} />
        {lesson.assignment && (
          <details className="text-sm">
            <summary className="min-h-11 cursor-pointer content-center">حذف تکلیف</summary>
            <form action={deleteAssignment}>
              <input type="hidden" name="lessonId" value={lesson.id} />
              <button className="min-h-11 text-accent underline">بله، تکلیف و همه‌ی پاسخ‌ها حذف شود</button>
            </form>
          </details>
        )}
      </section>
    </div>
  );
}
