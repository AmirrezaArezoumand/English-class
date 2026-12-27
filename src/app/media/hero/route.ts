import { getSetting } from "@/features/content/store";
import { getStorage } from "@/services/storage";

export async function GET() {
  const { heroPhotoKey } = await getSetting("home");
  if (!heroPhotoKey) return new Response(null, { status: 404 });
  return new Response(null, {
    status: 302,
    headers: { location: await getStorage().signedUrl(heroPhotoKey, 3600), "cache-control": "public, max-age=600" },
  });
}
