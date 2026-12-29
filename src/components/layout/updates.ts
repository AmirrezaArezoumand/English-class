"use server";

import { getDb } from "@/lib/db";
import { formatWhen } from "@/lib/jalali";
import { isShowcase } from "@/lib/showcase";
import { showcaseLessons } from "@/lib/showcase-lessons";

// The mobile bell loads public updates only when opened.
export async function getUpdates() {
  if (isShowcase) {
    const { title, slug } = showcaseLessons[0];
    return { live: null, post: { title, slug } };
  }
  try {
    const db = getDb();
    const [live, post] = await Promise.all([
      db.liveClass.findFirst({
        where: { status: "PUBLISHED", startsAt: { gt: new Date() } },
        orderBy: { startsAt: "asc" },
        select: { title: true, startsAt: true },
      }),
      db.post.findFirst({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        select: { title: true, slug: true },
      }),
    ]);
    return { live: live && { title: live.title, time: formatWhen(live.startsAt) }, post };
  } catch (error) {
    console.error("Could not load navigation updates", error);
    return null;
  }
}
