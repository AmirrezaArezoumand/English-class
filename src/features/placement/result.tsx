import Link from "next/link";
import type { PlacementRequest } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";

/** The teacher's verdict, shown on the placement page and in the panel. */
export async function PlacementResult({ request }: { request: PlacementRequest }) {
  const course = request.recommendedSlug
    ? await getDb().course.findFirst({ where: { slug: request.recommendedSlug, status: "PUBLISHED" } })
    : null;
  return (
    <div className="card space-y-3 p-5">
      <p className="text-lg font-extrabold">سطح شما: <bdi className="text-accent">{request.level}</bdi></p>
      {request.teacherNote && <p className="whitespace-pre-line leading-8 text-muted">{request.teacherNote}</p>}
      {course && <Link href={`/courses/${course.slug}`} className="btn btn-primary">دوره‌ی پیشنهادی: {course.title}</Link>}
    </div>
  );
}
