import Link from "next/link";
import { formatDay } from "@/lib/jalali";

type Props = { post: { id: string; slug: string; title: string; summary: string; coverKey: string | null; publishedAt: Date | null } };

export function PostCard({ post }: Props) {
  return (
    <Link href={`/blog/${post.slug}`} className="card flex h-full flex-col overflow-hidden hover:border-gold">
      <div className="relative aspect-[2/1] bg-gradient-to-br from-brand to-surface-2">
        {post.coverKey && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/media/posts/${post.id}?v=${encodeURIComponent(post.coverKey)}`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="font-extrabold leading-7">{post.title}</h2>
        <p className="text-sm leading-7 text-muted">{post.summary}</p>
        {post.publishedAt && <p className="mt-auto pt-2 text-xs text-muted">{formatDay(post.publishedAt)}</p>}
      </div>
    </Link>
  );
}
