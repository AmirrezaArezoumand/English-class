import { Award, Gem, Headphones, MonitorSmartphone, Zap } from "lucide-react";
import { getSetting } from "@/features/content/store";

// Icons stay in code; their texts are edited in the admin panel.
const icons = [Headphones, Zap, Award, MonitorSmartphone, Gem];

export async function Features() {
  const items = (await getSetting("home")).facts.map((fact, i) => ({ ...fact, icon: icons[i] })).filter((fact) => fact.title);
  if (items.length === 0) return null;
  return (
    <div className="mx-auto mt-3 w-full max-w-[104rem] px-3 sm:px-9 lg:mt-5">
      <ul className="panel grid grid-cols-4 py-2.5 lg:flex lg:py-4">
        {items.map(({ title, text, icon: Icon }, i) => (
          <li key={title} className={`flex-col items-center gap-1 border-s border-accent/40 px-1 text-center first:border-s-0 lg:flex-1 lg:flex-row lg:justify-center lg:gap-3 lg:text-start ${i === 4 ? "hidden lg:flex" : "flex"}`}>
            <Icon aria-hidden className="size-7 shrink-0 lg:size-9" stroke="url(#gold-ui)" fill="url(#gold-ui)" fillOpacity={0.3} />
            <span className="text-[0.6rem] leading-4 sm:text-sm sm:leading-6">
              <span className="block">{title}</span>
              <span className="block">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
