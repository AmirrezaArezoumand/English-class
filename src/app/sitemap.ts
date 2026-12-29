import type { MetadataRoute } from "next";
import { getDb } from "@/lib/db";
import { appOrigin } from "@/lib/origin";
import { isShowcase } from "@/lib/showcase";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = appOrigin();
  const pages = ["", "/courses", "/classes", "/placement", "/resources", "/blog", "/about", "/contact", "/verify"];
  const navigation = pages.map((path) => ({ url: `${origin}${path || "/"}` }));
  if (isShowcase) return navigation;
  const db = getDb();
  const [courses, posts] = await Promise.all([
    db.course.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } }),
    db.post.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, publishedAt: true } }),
  ]);
  return [
    ...navigation,
    ...courses.map((c) => ({ url: `${origin}/courses/${encodeURIComponent(c.slug)}` })),
    ...posts.map((p) => ({ url: `${origin}/blog/${encodeURIComponent(p.slug)}`, lastModified: p.publishedAt ?? undefined })),
  ];
}
