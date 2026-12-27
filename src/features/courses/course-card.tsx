import { GraduationCap } from "lucide-react";
import { CourseTile } from "./course-tile";
import { priceLabel } from "./labels";

type Props = { course: { id: string; slug: string; title: string; summary: string; level: string; priceRial: bigint; coverKey: string | null } };

export function CourseCard({ course }: Props) {
  return (
    <CourseTile
      href={`/courses/${course.slug}`}
      title={course.title}
      summary={course.summary}
      tag={course.level}
      meta={<span className="text-accent">{priceLabel(course.priceRial)}</span>}
      icon={GraduationCap}
      image={
        course.coverKey && (
          // Served through a signed redirect, which next/image cannot optimise.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/media/covers/${course.id}?v=${encodeURIComponent(course.coverKey)}`} alt="" className="absolute inset-0 size-full object-cover" />
        )
      }
    />
  );
}
