import { BarChart3, BookOpen, Headphones, MessageCircle } from "lucide-react";

// Two fixed lines each, so the four labels line up on every phone width.
const skills = [
  { icon: Headphones, lines: ["تقویت", "مهارت شنیداری"] },
  { icon: BookOpen, lines: ["گسترش", "دایره لغات"] },
  { icon: MessageCircle, lines: ["بهبود", "مکالمه"] },
  { icon: BarChart3, lines: ["آمادگی", "آزمون‌ها"] },
];

export function SkillTiles() {
  return (
    // Pulled up over the lower edge of the hero ribbon, so the two read as one piece.
    <ul aria-label="مهارت‌ها" className="relative z-10 mx-auto -mt-5 grid max-w-6xl grid-cols-4 gap-1.5 px-3 sm:mt-3 sm:gap-3 sm:px-6 lg:hidden">
      {skills.map(({ icon: Icon, lines }) => (
        <li key={lines[1]} className="card flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-b from-brand/20 to-transparent px-0.5 py-3 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-brand/25 ring-1 ring-gold/30">
            <Icon aria-hidden className="size-5 text-accent" />
          </span>
          <span className="text-[clamp(0.625rem,2.9vw,0.875rem)] font-medium leading-5">
            {lines.map((line) => <span key={line} className="block whitespace-nowrap">{line}</span>)}
          </span>
        </li>
      ))}
    </ul>
  );
}
