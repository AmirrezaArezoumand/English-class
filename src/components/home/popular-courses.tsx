import { ChevronLeft, Users } from "lucide-react";
import Link from "next/link";
import { toPersianNumber } from "@/lib/format";
import { sampleCourses } from "@/lib/sample-courses";

export function PopularCourses() {
  return (
    <section aria-labelledby="popular-courses" className="container-page mt-12">
      <div className="flex items-center justify-between gap-4">
        <h2 id="popular-courses" className="text-xl font-extrabold sm:text-2xl">دوره‌های آموزشی محبوب</h2>
        <Link href="/courses" className="flex min-h-11 items-center gap-1 text-sm text-muted hover:text-text">
          مشاهده همه
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
      </div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sampleCourses.map(({ slug, title, summary, tag, sessions, icon: Icon }) => (
          <li key={slug}>
            <Link href={`/courses/${slug}`} className="flex h-full overflow-hidden rounded-3xl border border-line bg-surface hover:border-accent sm:flex-col">
              <div className="grid w-28 shrink-0 place-items-center bg-gradient-to-br from-brand to-ink sm:aspect-video sm:w-full">
                <Icon aria-hidden className="size-12 text-gold" strokeWidth={1.25} />
              </div>
              <div className="flex flex-1 flex-col items-start gap-2 p-4">
                <span className="rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-ink">{tag}</span>
                <h3 className="font-extrabold leading-7">{title}</h3>
                <p className="text-sm leading-6 text-muted">{summary}</p>
                <p className="mt-auto flex items-center gap-2 pt-1 text-sm text-muted">
                  <Users aria-hidden className="size-4" />
                  {toPersianNumber(sessions)} جلسه
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
