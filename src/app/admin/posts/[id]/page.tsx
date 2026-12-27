import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/features/auth/session";
import { deletePost } from "@/features/content/admin-actions";
import { FileUpload } from "@/features/courses/file-upload";
import { getDb } from "@/lib/db";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "ویرایش مطلب" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("ADMIN");
  const post = await getDb().post.findUnique({ where: { id: (await params).id } });
  if (!post) notFound();
  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/posts" className="text-sm text-muted underline">بازگشت به بلاگ</Link>
        <Link href={`/blog/${post.slug}`} className="btn btn-secondary text-sm">دیدن مطلب</Link>
      </div>
      <PostForm post={post} />
      <div className="card flex flex-wrap items-center gap-4 p-5">
        <p className="text-sm text-muted">{post.coverKey ? "تصویر مطلب آپلود شده است." : "مطلب تصویر ندارد."}</p>
        <FileUpload kind="post" id={post.id} label="آپلود تصویر" />
      </div>
      <details className="text-sm">
        <summary className="min-h-11 cursor-pointer content-center">حذف مطلب</summary>
        <form action={deletePost}>
          <input type="hidden" name="id" value={post.id} />
          <button className="min-h-11 text-accent underline">بله، حذف شود</button>
        </form>
      </details>
    </div>
  );
}
