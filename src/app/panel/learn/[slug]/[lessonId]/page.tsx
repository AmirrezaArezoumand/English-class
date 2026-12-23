import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { canWatch } from "@/features/courses/rules";
import { getDb } from "@/lib/db";
import { getStorage } from "@/services/storage";

export const metadata: Metadata = { title: "پخش درس" };

export default async function LessonPage({ params }: { params: Promise<{ slug: string; lessonId: string }> }) {
  const user = await requireUser();
  const { slug, lessonId } = await params;
  const lesson = await getDb().lesson.findUnique({ where: { id: lessonId }, include: { chapter: { include: { course: true } } } });
  const course = lesson?.chapter.course;
  if (!lesson || !course || course.slug !== slug) notFound();

  const enrollment = await getDb().enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } });
  const allowed = canWatch({ isAdmin: user.role === "ADMIN", isEnrolled: Boolean(enrollment), isFreeLesson: lesson.isFree, courseStatus: course.status });
  if (!allowed) redirect(`/courses/${course.slug}`);

  // Signed only after the access check. Long enough to finish watching one lesson.
  const src = lesson.videoKey ? await getStorage().signedUrl(lesson.videoKey, 2 * 3600) : null;

  return (
    <div className="container-page max-w-4xl space-y-4 py-8">
      <Link href={`/courses/${course.slug}`} className="text-sm text-muted underline">{course.title}</Link>
      <h1 className="text-2xl font-extrabold">{lesson.title}</h1>
      {src ? (
        <video src={src} controls controlsList="nodownload" playsInline preload="metadata" className="aspect-video w-full rounded-3xl bg-black" />
      ) : (
        <p className="card p-6 text-muted">ویدیوی این درس هنوز آماده نیست.</p>
      )}
    </div>
  );
}
