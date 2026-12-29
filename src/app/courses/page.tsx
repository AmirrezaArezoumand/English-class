import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard } from "@/features/courses/course-card";
import { LEVELS } from "@/features/courses/labels";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "دوره‌ها" };

type Search = { level?: string; topic?: string; q?: string };

export default async function CoursesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const level = LEVELS.find((value) => value === query.level);
  const topic = typeof query.topic === "string" && query.topic ? query.topic : undefined;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 60) : "";
  const matching = q ? { OR: [{ title: { contains: q, mode: "insensitive" as const } }, { summary: { contains: q, mode: "insensitive" as const } }] } : {};
  const db = getDb();
  const [courses, topics] = await Promise.all([
    db.course.findMany({ where: { status: "PUBLISHED", level, topic, ...matching }, orderBy: { createdAt: "desc" } }),
    db.course.findMany({ where: { status: "PUBLISHED" }, select: { topic: true }, distinct: ["topic"] }),
  ]);
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="section-title">دوره‌ها</h1>
      <form className="card flex flex-wrap items-end gap-3 p-4">
        <label className="label grow">جستجو
          <input className="field" name="q" type="search" defaultValue={q} maxLength={60} />
        </label>
        <label className="label">سطح
          <select className="field" name="level" defaultValue={level ?? ""}>
            <option value="">همه</option>
            {LEVELS.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="label">موضوع
          <select className="field" name="topic" defaultValue={topic ?? ""}>
            <option value="">همه</option>
            {topics.map((row) => <option key={row.topic}>{row.topic}</option>)}
          </select>
        </label>
        <button className="btn btn-primary">فیلتر</button>
      </form>
      {courses.length === 0 ? (
        <p className="py-10 text-center text-muted">
          دوره‌ای با این مشخصات نیست. <Link href="/courses" className="underline">همه‌ی دوره‌ها</Link>
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => <li key={course.id}><CourseCard course={course} /></li>)}
        </ul>
      )}
    </div>
  );
}
