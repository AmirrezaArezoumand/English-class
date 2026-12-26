type Item = { course: { title: string; slug: string } | null; liveClass: { title: string } | null };

/** What an order line was for. */
export const itemTitle = (item: Item) => item.course?.title ?? `کلاس ${item.liveClass?.title ?? ""}`;
