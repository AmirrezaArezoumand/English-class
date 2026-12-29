import { Lock, PlayCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/features/auth/session";
import { enrollFree } from "@/features/courses/actions";
import { outline, priceLabel } from "@/features/courses/labels";
import { canWatch } from "@/features/courses/rules";
import { SampleCourseDetail } from "@/features/courses/sample-course";
import { getDb } from "@/lib/db";
import { sampleCourses } from "@/lib/sample-courses";
import { isShowcase } from "@/lib/showcase";
import { JsonLd } from "@/components/json-ld";
import { site } from "@/config/site";
import { appOrigin } from "@/lib/origin";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const user = await getCurrentUser();
  const course = await getDb().course.findUnique({ where: { slug }, include: { chapters: outline } });
  if (!course) return null;
  const isAdmin = user?.role === "ADMIN";
  const isEnrolled = Boolean(user && (await getDb().enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } })));
  // Drafts are hidden; archived courses remain for their students.
  if (!isAdmin && (course.status === "DRAFT" || (course.status === "ARCHIVED" && !isEnrolled))) return null;
  return { course, isAdmin, isEnrolled };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = isShowcase ? sampleCourses.find((sample) => sample.slug === slug) : (await load(slug))?.course;
  return course ? { title: course.title, description: course.summary } : {};
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  if (isShowcase) {
    const sample = sampleCourses.find((course) => course.slug === slug);
    if (!sample) notFound();
    return <SampleCourseDetail course={sample} />;
  }
  const data = await load(slug);
  if (!data) notFound();
  const { course, isAdmin, isEnrolled } = data;

  return (
    <div className="container-page space-y-8 py-12">
      <JsonLd data={{ "@type": "Course", name: course.title, description: course.summary, inLanguage: "fa", provider: { "@type": "Organization", name: site.name, url: appOrigin() } }} />
      <header className="card space-y-3 p-6">
        <p className="w-fit rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-ink">{course.level} · {course.topic}</p>
        <h1 className="text-3xl font-black leading-[1.6]">{course.title}</h1>
        <p className="text-muted">{course.summary}</p>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <span className="text-xl font-extrabold text-accent">{priceLabel(course.priceRial)}</span>
          {isEnrolled ? (
            <span className="text-sm font-bold">شما به این دوره دسترسی دارید.</span>
          ) : course.priceRial === 0n ? (
            <form action={enrollFree}>
              <input type="hidden" name="courseId" value={course.id} />
              <button className="btn btn-primary">ثبت‌نام رایگان</button>
            </form>
          ) : (
            <Link href={`/checkout/${course.slug}`} className="btn btn-primary">خرید دوره</Link>
          )}
        </div>
      </header>
      <p className="max-w-3xl whitespace-pre-line leading-8 text-muted">{course.description}</p>

      <h2 className="section-title">سرفصل‌ها</h2>
      {course.chapters.length === 0 && <p className="text-muted">سرفصل‌ها به‌زودی اضافه می‌شوند.</p>}
      {course.chapters.map((chapter) => (
        <section key={chapter.id} className="card p-5">
          <h3 className="font-extrabold">{chapter.title}</h3>
          <ul className="mt-2">
            {chapter.lessons.map((lesson) => {
              const open = canWatch({ isAdmin, isEnrolled, isFreeLesson: lesson.isFree, courseStatus: course.status });
              const row = (
                <>
                  {open ? <PlayCircle aria-hidden className="size-5 text-accent" /> : <Lock aria-label="قفل" className="size-5 text-muted" />}
                  <span className="flex-1">{lesson.title}</span>
                  {lesson.isFree && <span className="text-xs text-accent">رایگان</span>}
                </>
              );
              return (
                <li key={lesson.id} className="border-t border-line first:border-t-0">
                  {open ? (
                    <Link href={`/panel/learn/${course.slug}/${lesson.id}`} className="flex min-h-12 items-center gap-3 hover:text-accent">{row}</Link>
                  ) : (
                    <div className="flex min-h-12 items-center gap-3 text-muted">{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
