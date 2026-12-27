import { visibleStats } from "@/features/content/settings";
import { getSetting } from "@/features/content/store";

export async function Stats() {
  const items = visibleStats((await getSetting("home")).stats);
  if (items.length === 0) return null;
  return (
    <dl className="container-page mt-6 flex flex-wrap justify-center gap-x-16 gap-y-6 text-center">
      {items.map((stat) => (
        <div key={stat.label} className="flex flex-col-reverse">
          <dt className="text-sm text-muted">{stat.label}</dt>
          <dd className="text-2xl font-extrabold">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
