import { Download, FileText } from "lucide-react";
import type { Metadata } from "next";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "منابع رایگان", description: "جزوه و تمرین رایگان زبان انگلیسی" };

export default async function ResourcesPage() {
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
