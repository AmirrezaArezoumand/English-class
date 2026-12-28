import { connection } from "next/server";
import { ChevronLeft, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CourseCard } from "@/features/courses/course-card";
import { CourseTile } from "@/features/courses/course-tile";
import { getDb } from "@/lib/db";
import { toPersianNumber } from "@/lib/format";
import { sampleCourses } from "@/lib/sample-courses";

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
  const courses = await publishedCourses();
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
      {courses.length > 0 ? (
        <ul className="mt-4 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {courses.map((course) => <li key={course.id}><CourseCard course={course} /></li>)}
        </ul>
      ) : (
      <ul className="mt-4 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {sampleCourses.map(({ slug, title, summary, tag, sessions, icon, image }) => (
          <li key={slug}>
            <CourseTile
              href="/courses"
              title={title}
              summary={summary}
              tag={tag}
              icon={icon}
              meta={
                <span className="flex items-center gap-1.5">
                  <Users aria-hidden className="size-4" />
                  {toPersianNumber(sessions)} جلسه
                </span>
              }
              image={<Image src={image} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 11rem" className="object-cover" />}
            />
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}
