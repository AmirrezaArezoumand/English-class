import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import conversation from "@/assets/images/course-conversation.jpg";
import grammar from "@/assets/images/course-grammar.jpg";
import { PostCard } from "@/features/content/post-card";
import { getDb } from "@/lib/db";
import { toPersianNumber } from "@/lib/format";
import { isShowcase } from "@/lib/showcase";
import { showcaseLessons } from "@/lib/showcase-lessons";

export const metadata: Metadata = { title: "بلاگ آموزشی", description: "نکته‌ها و مقاله‌های آموزش زبان انگلیسی" };

const PER_PAGE = 12;

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  if (isShowcase) {
    return (
      <div className="container-page max-w-4xl space-y-6 py-12">
        <h1 className="section-title">بلاگ آموزشی</h1>
        <div className="grid gap-5 sm:grid-cols-2">
          {showcaseLessons.map(({ slug, title, summary }) => (
            <Link key={slug} href={`/blog/${slug}`} className="card overflow-hidden hover:border-accent">
              <Image src={slug === "present-tenses" ? grammar : conversation} alt="" className="aspect-[2/1] w-full object-cover" sizes="(max-width: 640px) 100vw, 430px" />
              <h2 className="px-5 pt-5 text-lg font-extrabold">{title}</h2>
              <p className="p-5 pt-2 leading-7 text-muted">{summary}</p>
            </Link>
          ))}
        </div>
      </div>
    );
  }
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const where = { status: "PUBLISHED" as const };
  const [posts, total] = await Promise.all([
    getDb().post.findMany({ where, orderBy: { publishedAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    getDb().post.count({ where }),
  ]);
  const pages = Math.ceil(total / PER_PAGE);
  return (
    <div className="container-page space-y-8 py-12">
      <h1 className="text-3xl font-black">بلاگ آموزشی</h1>
      {posts.length === 0 ? (
        <p className="text-muted">هنوز مطلبی منتشر نشده است.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => <li key={post.id}><PostCard post={post} /></li>)}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="صفحه‌های بلاگ" className="flex items-center justify-center gap-4">
          {page > 1 && <Link href={`/blog?page=${page - 1}`} className="btn btn-secondary">جدیدتر</Link>}
          <span className="text-sm text-muted">صفحه‌ی {toPersianNumber(page)} از {toPersianNumber(pages)}</span>
          {page < pages && <Link href={`/blog?page=${page + 1}`} className="btn btn-secondary">قدیمی‌تر</Link>}
        </nav>
      )}
    </div>
  );
}
