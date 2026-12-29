import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/features/auth/session";
import { RichText } from "@/features/content/rich-text";
import { getDb } from "@/lib/db";
import { formatDay } from "@/lib/jalali";
import { JsonLd } from "@/components/json-ld";
import { appOrigin } from "@/lib/origin";
import { isShowcase } from "@/lib/showcase";
import { showcaseLessons } from "@/lib/showcase-lessons";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  if (isShowcase) {
    const lesson = showcaseLessons.find((item) => item.slug === slug);
    return lesson ? { ...lesson, id: slug, status: "PUBLISHED", coverKey: null, publishedAt: null } : null;
  }
  const post = await getDb().post.findUnique({ where: { slug } });
  if (!post) return null;
  return post.status === "PUBLISHED" || (await getCurrentUser())?.role === "ADMIN" ? post : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await load((await params).slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function PostPage({ params }: Props) {
  const post = await load((await params).slug);
  if (!post) notFound();
  return (
    <article className="container-page max-w-3xl space-y-6 py-12">
      <JsonLd data={{ "@type": "BlogPosting", headline: post.title, description: post.summary, inLanguage: "fa", datePublished: post.publishedAt?.toISOString(), url: `${appOrigin()}/blog/${encodeURIComponent(post.slug)}` }} />
      <Link href="/blog" className="text-sm text-muted underline">بلاگ آموزشی</Link>
      <h1 className="text-3xl font-black leading-[1.6]">{post.title}</h1>
      {post.status !== "PUBLISHED" && <p className="font-bold text-accent">پیش‌نمایش: این مطلب منتشر نشده است.</p>}
      {post.publishedAt && <p className="text-sm text-muted">{formatDay(post.publishedAt)}</p>}
      {post.coverKey && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/media/posts/${post.id}?v=${encodeURIComponent(post.coverKey)}`} alt="" className="aspect-[2/1] w-full rounded-3xl object-cover" />
      )}
      <RichText source={post.body} />
      {isShowcase && <Link href={`/resources#${post.slug}`} className="btn btn-primary">تمرین این درس</Link>}
    </article>
  );
}
