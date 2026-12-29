import { Download, FileText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { isShowcase } from "@/lib/showcase";
import { showcaseLessons } from "@/lib/showcase-lessons";

export const metadata: Metadata = { title: "منابع رایگان", description: "جزوه و تمرین رایگان زبان انگلیسی" };

export default async function ResourcesPage() {
  if (isShowcase) {
    return (
      <div className="container-page max-w-3xl space-y-5 py-12">
        <h1 className="section-title">منابع رایگان</h1>
        {showcaseLessons.map(({ slug, title, exercise, answer }) => (
          <section key={slug} id={slug} className="card space-y-4 p-5">
            <h2 className="text-lg font-extrabold">{title}</h2>
            {exercise.split("\n").map((line) => <p key={line} dir="auto" className="leading-8">{line}</p>)}
            <details>
              <summary className="cursor-pointer font-bold text-accent">مشاهده پاسخ نمونه</summary>
              <p dir="ltr" className="mt-3 whitespace-pre-line leading-8">{answer}</p>
            </details>
            <div className="flex flex-wrap gap-3">
              <a className="btn btn-primary" download={`${slug}.txt`} href={`data:text/plain;charset=utf-8,${encodeURIComponent([title, exercise, answer].join("\n\n"))}`}>
                <Download aria-hidden className="size-4" />دانلود تمرین
              </a>
              <Link href={`/blog/${slug}`} className="btn btn-secondary">مطالعه درس</Link>
            </div>
          </section>
        ))}
      </div>
    );
  }
  const resources = await getDb().resource.findMany({ where: { status: "PUBLISHED", fileKey: { not: null } }, orderBy: { createdAt: "desc" } });
  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <h1 className="text-3xl font-black">منابع رایگان</h1>
      {resources.length === 0 && <p className="text-muted">هنوز منبعی منتشر نشده است.</p>}
      <ul className="space-y-3">
        {resources.map((resource) => (
          <li key={resource.id} className="card flex flex-wrap items-center gap-4 p-5">
            <span className="icon-tile"><FileText aria-hidden className="size-6" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="font-extrabold">{resource.title}</h2>
              {resource.description && <p className="text-sm leading-7 text-muted">{resource.description}</p>}
              <p className="text-xs text-muted" dir="ltr">{resource.fileKey!.split(".").pop()!.toUpperCase()}</p>
            </div>
            <a href={`/media/resources/${resource.id}`} className="btn btn-primary" aria-label={`دانلود ${resource.title}`}>
              <Download aria-hidden className="size-4" />
              دانلود
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
