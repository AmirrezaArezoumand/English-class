export const MAX_COURSE_QUERY = 100;

type SearchableCourse = {
  level: string; topic: string; title: string; slug: string; summary: string; description: string;
};

export function matchesSample(course: SearchableCourse, q: string, level?: string, topic?: string) {
  if ((level && level !== course.level) || (topic && topic !== course.topic)) return false;
  const term = q.toLowerCase();
  return !term || [course.title, course.topic, course.summary, course.description, course.slug]
    .some((value) => value.toLowerCase().includes(term));
}

export function courseSearch(value: string | string[] | undefined) {
  const q = typeof value === "string" ? value.replaceAll("\0", "").trim().slice(0, MAX_COURSE_QUERY) : "";
  if (!q) return { q, filter: {} };

  // Prisma uses ILIKE on PostgreSQL. Search for literal %, _ and backslashes.
  const match = { contains: q.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" } as const;
  return {
    q,
    filter: {
      OR: [{ title: match }, { topic: match }, { summary: match }, { description: match }, { slug: match }],
    },
  };
}
