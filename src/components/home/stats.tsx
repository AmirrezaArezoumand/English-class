import { stats, visibleStats } from "@/lib/stats";

export function Stats() {
  const items = visibleStats(stats);
  if (items.length === 0) return null;
  return (
    <dl className="container-page grid grid-cols-2 gap-6 text-center sm:grid-cols-4">
      {items.map((stat) => (
        <div key={stat.label} className="flex flex-col-reverse">
          <dt className="text-sm text-muted">{stat.label}</dt>
          <dd className="text-2xl font-extrabold">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
