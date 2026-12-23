import { getCurrentUser } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { getStorage } from "@/services/storage";

export async function GET(_: Request, { params }: { params: Promise<{ courseId: string }> }) {
  const course = await getDb().course.findUnique({ where: { id: (await params).courseId } });
  const visible = course && (course.status !== "DRAFT" || (await getCurrentUser())?.role === "ADMIN");
  if (!visible || !course.coverKey) return new Response(null, { status: 404 });
  return new Response(null, {
    status: 302,
    headers: { location: await getStorage().signedUrl(course.coverKey, 3600), "cache-control": "private, max-age=600" },
  });
}
