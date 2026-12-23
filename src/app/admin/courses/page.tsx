import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/features/auth/session";
import { priceLabel, STATUS_LABELS } from "@/features/courses/labels";
import { getDb } from "@/lib/db";
import { CourseForm } from "./course-form";

export const metadata: Metadata = { title: "مدیریت دوره‌ها" };

export default async function AdminCoursesPage() {
  await requireRole("ADMIN");
  const courses = await getDb().course.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="container-page space-y-8 py-12">
      <h1 className="text-2xl font-extrabold">دوره‌ها</h1>
      <ul className="space-y-2">
        {courses.length === 0 && <li className="text-muted">هنوز دوره‌ای نساخته‌اید. از فرم پایین شروع کنید.</li>}
        {courses.map((course) => (
          <li key={course.id}>
            <Link href={`/admin/courses/${course.id}`} className="card flex flex-wrap items-center justify-between gap-2 p-4 hover:border-gold">
              <span className="font-bold">{course.title}</span>
              <span className="text-sm text-muted">{STATUS_LABELS[course.status]} · {priceLabel(course.priceRial)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="section-title">دوره‌ی تازه</h2>
      <CourseForm />
    </div>
  );
}
