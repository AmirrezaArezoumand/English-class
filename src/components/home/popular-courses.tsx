import { connection } from "next/server";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { CourseCard } from "@/features/courses/course-card";
import { SampleCourseCard } from "@/features/courses/sample-course";
import { getDb } from "@/lib/db";
import { sampleCourses } from "@/lib/sample-courses";
import { isShowcase } from "@/lib/showcase";

async function publishedCourses() {
  await connection(); // not while the image is being built
  try {
    return await getDb().course.findMany({ where: { status: "PUBLISHED" }, orderBy: { createdAt: "desc" }, take: 4 });
  } catch (error) {
    // The home page must still open when the database is unreachable.
    console.error("Could not load courses", error);
    return [];
  }
}

export async function PopularCourses() {
  const courses = isShowcase ? [] : await publishedCourses();
  return (
    <section aria-labelledby="popular-courses" className="container-page mt-8 sm:mt-12">
      <div className="flex items-center justify-between gap-4">
        <h2 id="popular-courses" className="section-title whitespace-nowrap max-sm:!text-xl">
          <span>دوره‌های آموزشی<span className="max-sm:sr-only"> محبوب</span></span>
        </h2>
        <Link href="/courses" className="flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap text-xs sm:text-sm text-muted hover:text-text">
          مشاهده همه
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
      </div>
      <ul className="mt-4 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {courses.length > 0
          ? courses.map((course) => <li key={course.id}><CourseCard course={course} /></li>)
          : sampleCourses.slice(0, 4).map((course) => <li key={course.slug}><SampleCourseCard course={course} /></li>)}
      </ul>
    </section>
  );
}
