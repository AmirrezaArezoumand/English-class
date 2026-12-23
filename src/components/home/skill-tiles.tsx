import { BarChart3, BookOpen, Headphones, MessageCircle } from "lucide-react";

const skills = [
  { icon: Headphones, label: "تقویت مهارت شنیداری" },
  { icon: BookOpen, label: "گسترش دایره لغات" },
  { icon: MessageCircle, label: "بهبود مکالمه" },
  { icon: BarChart3, label: "آمادگی آزمون‌ها" },
];

export function SkillTiles() {
  return (
    <ul aria-label="مهارت‌ها" className="container-page mt-3 grid grid-cols-4 gap-2 lg:hidden">
      {skills.map(({ icon: Icon, label }) => (
        <li key={label} className="card flex min-h-28 flex-col items-center gap-2 rounded-[1.15rem] px-1 pb-3 pt-4 text-center">
          <Icon aria-hidden className="size-7 text-accent" />
          <span className="text-[0.7rem] leading-5 sm:text-sm">{label}</span>
        </li>
      ))}
    </ul>
  );
}
