import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/features/auth/session";
import { STATUS_LABELS } from "@/features/courses/labels";
import { getDb } from "@/lib/db";
import { PostForm } from "./post-form";

export const metadata: Metadata = { title: "مدیریت بلاگ" };

export default async function AdminPostsPage() {
  await requireRole("ADMIN");
  const posts = await getDb().post.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, title: true, status: true } });
  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">بلاگ</h1>
      <ul className="space-y-2">
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/posts/${post.id}`} className="card flex flex-wrap justify-between gap-2 p-4 hover:border-gold">
              <span className="font-bold">{post.title}</span>
              <span className="text-sm text-muted">{STATUS_LABELS[post.status]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="section-title">مطلب تازه</h2>
      <PostForm />
    </div>
  );
}
