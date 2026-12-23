import Link from "next/link";
import { priceLabel } from "./labels";

type Props = { course: { id: string; slug: string; title: string; summary: string; level: string; priceRial: bigint; coverKey: string | null } };

export function CourseCard({ course }: Props) {
  return (
    <Link href={`/courses/${course.slug}`} className="card flex h-full flex-col overflow-hidden hover:border-gold">
      <div className="relative aspect-[2/1] bg-gradient-to-br from-brand to-ink">
        {course.coverKey && (
          // Served through a signed redirect, which next/image cannot optimise.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/media/covers/${course.id}?v=${encodeURIComponent(course.coverKey)}`} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-ink">{course.level}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-extrabold leading-7">{course.title}</h3>
        <p className="text-xs leading-6 text-muted">{course.summary}</p>
        <p className="mt-auto pt-2 text-sm font-bold text-accent">{priceLabel(course.priceRial)}</p>
      </div>
    </Link>
  );
}
