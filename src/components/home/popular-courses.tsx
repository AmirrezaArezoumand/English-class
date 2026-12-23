import { ChevronLeft, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CourseCard } from "@/features/courses/course-card";
import { getDb } from "@/lib/db";
import { toPersianNumber } from "@/lib/format";
import { sampleCourses } from "@/lib/sample-courses";

async function publishedCourses() {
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
    <section aria-labelledby="popular-courses" className="container-page mt-12">
      <div className="flex items-center justify-between gap-4">
        <h2 id="popular-courses" className="section-title">دوره‌های آموزشی محبوب</h2>
        <Link href="/courses" className="flex min-h-11 shrink-0 items-center gap-1 text-sm text-muted hover:text-text">
          مشاهده همه
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
      </div>
      {courses.length > 0 ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => <li key={course.id}><CourseCard course={course} /></li>)}
        </ul>
      ) : (
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sampleCourses.map(({ slug, title, summary, tag, sessions, icon: Icon, image }) => (
          <li key={slug}>
            <Link href="/courses" className="card group relative flex h-full overflow-hidden transition hover:border-gold motion-safe:hover:-translate-y-1 sm:flex-col">
              <div className="relative w-32 shrink-0 overflow-hidden sm:aspect-[2/1] sm:w-full">
                <Image src={image} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 8rem" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-t from-surface to-transparent to-40% sm:block" />
                <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-ink">{tag}</span>
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                <h3 className="font-extrabold leading-7">{title}</h3>
                <p className="text-xs leading-6 text-muted">{summary}</p>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <p className="flex items-center gap-2 text-sm text-muted">
                    <Users aria-hidden className="size-4" />
                    {toPersianNumber(sessions)} جلسه
                  </p>
                  <span className="grid h-8 w-11 place-items-center rounded-full bg-gold text-ink">
                    <ChevronLeft aria-hidden className="size-4" strokeWidth={3} />
                  </span>
                </div>
              </div>
              <span className="icon-tile m-3 hidden self-center max-sm:min-[430px]:grid">
                <Icon aria-hidden className="size-6" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}
