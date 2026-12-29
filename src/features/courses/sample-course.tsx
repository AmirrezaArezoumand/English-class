import { ChevronDown, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toPersianNumber } from "@/lib/format";
import type { SampleCourse } from "@/lib/sample-courses";
import { isShowcase } from "@/lib/showcase";
import { CourseTile } from "./course-tile";

type Props = { course: SampleCourse };

export function SampleCourseCard({ course, eager }: Props & { eager?: boolean }) {
  return (
    <CourseTile
      href={isShowcase ? `/courses/${course.slug}` : "/courses"}
      title={course.title}
      summary={course.summary}
      tag={isShowcase ? course.level : course.topic}
      icon={course.icon}
      meta={isShowcase ? <span className="text-accent">درس نمونه · {course.topic}</span> : `${toPersianNumber(course.sessions)} جلسه`}
      image={<Image src={course.image} alt="" fill loading={eager ? "eager" : "lazy"} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 11rem" className="object-cover" />}
    />
  );
}

export function SampleCourseDetail({ course }: Props) {
  const { exercise } = course;
  return (
    <article className="container-page max-w-4xl space-y-6 py-8">
      <Link href="/courses" className="inline-flex min-h-11 items-center gap-1 font-bold text-accent hover:underline">
        <ChevronRight className="size-5" aria-hidden /> همهٔ دوره‌ها
      </Link>
      <header className="card flex flex-col overflow-hidden sm:flex-row">
        <Image src={course.image} alt="" loading="eager" sizes="(min-width: 640px) 300px, 100vw" className="h-40 w-full object-cover sm:h-auto sm:w-1/3" />
        <div className="space-y-3 p-5 sm:p-7">
          <p className="text-sm font-bold text-accent">درس نمونه · {course.topic} · <bdi>{course.level}</bdi></p>
          <h1 className="text-2xl font-black sm:text-3xl">{course.title}</h1>
          <p className="leading-8 text-muted">{course.description}</p>
        </div>
      </header>
      <section aria-labelledby="exercise" className="card space-y-4 p-5 sm:p-7">
        <h2 id="exercise" className="section-title">تمرین</h2>
        <p className="leading-8">{exercise.instruction}</p>
        <p lang="en" dir="ltr" className="rounded-2xl bg-bg p-4 text-lg leading-8">{exercise.prompt}</p>
        <details className="group">
          <summary className="btn btn-primary cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">نمایش پاسخ نمونه</span>
            <span className="hidden group-open:inline">بستن پاسخ</span>
            <ChevronDown aria-hidden className="size-5 group-open:rotate-180" />
          </summary>
          <p lang="en" dir="ltr" className="my-4 text-lg font-bold leading-8 text-accent">{exercise.answer}</p>
          <p className="leading-8 text-muted">{exercise.explanation}</p>
        </details>
      </section>
    </article>
  );
}
