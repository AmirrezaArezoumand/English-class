import { getCurrentUser } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { getStorage } from "@/services/storage";

/** Free downloads need no sign-in; drafts are for the admin only. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const resource = await getDb().resource.findUnique({ where: { id: (await params).id } });
  const visible = resource && (resource.status === "PUBLISHED" || (await getCurrentUser())?.role === "ADMIN");
  if (!visible || !resource.fileKey) return new Response(null, { status: 404 });
  const name = `resource-${resource.id}.${resource.fileKey.split(".").pop()}`;
  return new Response(null, { status: 302, headers: { location: await getStorage().signedUrl(resource.fileKey, 3600, name) } });
}
