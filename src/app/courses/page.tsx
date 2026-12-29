import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard } from "@/features/courses/course-card";
import { LEVELS } from "@/features/courses/labels";
import { SampleCourseCard } from "@/features/courses/sample-course";
import { courseSearch, matchesSample, MAX_COURSE_QUERY } from "@/features/courses/search";
import { getDb } from "@/lib/db";
import { sampleCourses } from "@/lib/sample-courses";
import { isShowcase } from "@/lib/showcase";

export const metadata: Metadata = { title: "دوره‌ها" };

type Search = { level?: string | string[]; topic?: string | string[]; q?: string | string[] };

export default async function CoursesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const level = LEVELS.find((value) => value === query.level);
  const topic = typeof query.topic === "string" && query.topic && !query.topic.includes("\0") ? query.topic : undefined;
  const { q, filter } = courseSearch(query.q);
  const [courses, topics] = isShowcase
    ? [
        sampleCourses.filter((course) => matchesSample(course, q, level, topic)),
        Array.from(new Set(sampleCourses.map((course) => course.topic)), (topic) => ({ topic })),
      ] as const
    : await Promise.all([
        getDb().course.findMany({ where: { status: "PUBLISHED", level, topic, ...filter }, orderBy: { createdAt: "desc" } }),
        getDb().course.findMany({ where: { status: "PUBLISHED" }, select: { topic: true }, distinct: ["topic"] }),
      ]);
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="section-title">دوره‌ها</h1>
      <form
        key={JSON.stringify([q, level, topic])}
        action="/courses"
        method="get"
        role="search"
        aria-label="جست‌وجو و فیلتر دوره‌ها"
        className="card flex flex-wrap items-end gap-3 p-4"
      >
        <label className="label min-w-0 basis-full sm:grow sm:basis-48">جست‌وجو در دوره‌ها
          <input type="search" name="q" dir="auto" defaultValue={q} maxLength={MAX_COURSE_QUERY} className="field min-w-0" />
        </label>
        <label className="label max-sm:flex-1">سطح
          <select className="field" name="level" defaultValue={level ?? ""}>
            <option value="">همه</option>
            {LEVELS.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="label min-w-0 max-w-56 max-sm:flex-1">موضوع
          <select className="field min-w-0" name="topic" defaultValue={topic ?? ""}>
            <option value="">همه</option>
            {topics.map((row) => <option key={row.topic}>{row.topic}</option>)}
          </select>
        </label>
        <button type="submit" className="btn btn-primary">جست‌وجو</button>
        {(q || level || topic) && <Link className="btn btn-secondary" href="/courses">پاک کردن فیلترها</Link>}
      </form>
      {courses.length === 0 ? (
        <p className="py-10 text-center text-muted">
          دوره‌ای با این مشخصات نیست. <Link href="/courses" className="underline">همه‌ی دوره‌ها</Link>
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course, index) => (
            <li key={course.slug}>
              {"id" in course ? <CourseCard course={course} /> : <SampleCourseCard course={course} eager={index === 0} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
