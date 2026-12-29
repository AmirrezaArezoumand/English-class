import { getDb } from "@/lib/db";
import { isShowcase } from "@/lib/showcase";

export const dynamic = "force-dynamic";

/** Used by the container health check: answers only when the database does. */
export async function GET() {
  if (isShowcase) return Response.json({ ok: true, mode: "showcase" });
  try {
    await getDb().$queryRaw`SELECT 1`;
    return Response.json({ ok: true });
  } catch (error) {
    console.error("health check failed", error);
    return Response.json({ ok: false }, { status: 503 });
  }
}
