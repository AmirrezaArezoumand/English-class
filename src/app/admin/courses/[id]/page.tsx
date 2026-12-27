import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/features/auth/session";
import { addChapter, addLesson, deleteChapter, deleteLesson } from "@/features/courses/admin-actions";
import { FileUpload } from "@/features/courses/file-upload";
import { outline } from "@/features/courses/labels";
import { toPersianNumber } from "@/lib/format";
import { getDb } from "@/lib/db";
import { CourseForm } from "../course-form";
import { GrantForm } from "./grant-form";

export const metadata: Metadata = { title: "ویرایش دوره" };

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("ADMIN");
  const course = await getDb().course.findUnique({
    where: { id: (await params).id },
    include: { chapters: outline, _count: { select: { enrollments: true } } },
  });
  if (!course) notFound();

  return (
    <div className="container-page space-y-8 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{course.title}</h1>
        <Link href={`/courses/${course.slug}`} className="btn btn-secondary text-sm">دیدن صفحه‌ی دوره</Link>
      </div>
      <CourseForm
        course={{
          id: course.id, title: course.title, slug: course.slug, summary: course.summary, description: course.description,
          level: course.level, topic: course.topic, status: course.status, price: String(course.priceRial / 10n),
        }}
      />
      <div className="card flex flex-wrap items-center gap-4 p-5">
        <p className="text-sm text-muted">{course.coverKey ? "تصویر دوره آپلود شده است." : "تصویر دوره ندارد."}</p>
        <FileUpload kind="cover" id={course.id} label="آپلود تصویر دوره" />
      </div>

      <h2 className="section-title">فصل‌ها و درس‌ها</h2>
      {course.chapters.map((chapter) => (
        <section key={chapter.id} className="card space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-extrabold">{chapter.title}</h3>
            <details className="text-sm">
              <summary className="cursor-pointer">حذف فصل</summary>
              <form action={deleteChapter}>
                <input type="hidden" name="chapterId" value={chapter.id} />
                <button className="min-h-11 text-accent underline">بله، فصل و ویدیوهایش حذف شود</button>
              </form>
            </details>
          </div>
          <ul className="space-y-3">
            {chapter.lessons.map((lesson) => (
              <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                <div>
                  <p className="font-bold">{lesson.title}</p>
                  <p className="text-xs text-muted">{lesson.isFree ? "رایگان · " : ""}{lesson.videoKey ? "ویدیو دارد" : "بدون ویدیو"}</p>
                </div>
                <div className="flex flex-wrap items-start gap-3">
                  <FileUpload kind="video" id={lesson.id} label={lesson.videoKey ? "تعویض ویدیو" : "آپلود ویدیو (MP4)"} />
                  <Link href={`/admin/lessons/${lesson.id}`} className="btn btn-secondary text-sm">آزمون و تکلیف</Link>
                  {lesson.videoKey && <Link href={`/panel/learn/${course.slug}/${lesson.id}`} className="btn btn-secondary text-sm">پخش</Link>}
                  <details className="text-sm">
                    <summary className="min-h-11 cursor-pointer content-center">حذف</summary>
                    <form action={deleteLesson}>
                      <input type="hidden" name="lessonId" value={lesson.id} />
                      <button className="min-h-11 text-accent underline">بله، حذف شود</button>
                    </form>
                  </details>
                </div>
              </li>
            ))}
          </ul>
          <form action={addLesson} className="flex flex-wrap items-end gap-3 border-t border-line pt-4">
            <input type="hidden" name="chapterId" value={chapter.id} />
            <label className="label">عنوان درس تازه<input className="field" name="title" required maxLength={120} /></label>
            <label className="flex min-h-12 items-center gap-2 text-sm"><input type="checkbox" name="isFree" />نمونه‌ی رایگان</label>
            <button className="btn btn-secondary">افزودن درس</button>
          </form>
        </section>
      ))}
      <form action={addChapter} className="card flex flex-wrap items-end gap-3 p-5">
        <input type="hidden" name="courseId" value={course.id} />
        <label className="label">عنوان فصل تازه<input className="field" name="title" required maxLength={120} /></label>
        <button className="btn btn-primary">افزودن فصل</button>
      </form>

      <h2 className="section-title">دسترسی دستی ({toPersianNumber(course._count.enrollments)} زبان‌آموز)</h2>
      <GrantForm courseId={course.id} />
    </div>
  );
}
