export type Stat = { label: string; value: string; isVisible: boolean };

/** Stats stay hidden until the admin enters real data and turns them on. */
export const stats: Stat[] = [
  { label: "زبان‌آموز", value: "", isVisible: false },
  { label: "دوره تخصصی", value: "", isVisible: false },
  { label: "سال تجربه تدریس", value: "", isVisible: false },
  { label: "رضایت کاربران", value: "", isVisible: false },
];

export function visibleStats(all: Stat[]): Stat[] {
  return all.filter((stat) => stat.isVisible && stat.value.trim() !== "");
}
