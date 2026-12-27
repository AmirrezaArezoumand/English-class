import { getCurrentUser } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { getStorage } from "@/services/storage";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const post = await getDb().post.findUnique({ where: { id: (await params).id } });
  const visible = post && (post.status === "PUBLISHED" || (await getCurrentUser())?.role === "ADMIN");
  if (!visible || !post.coverKey) return new Response(null, { status: 404 });
  return new Response(null, {
    status: 302,
    headers: { location: await getStorage().signedUrl(post.coverKey, 3600), "cache-control": "private, max-age=600" },
  });
}
