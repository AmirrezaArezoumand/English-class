import { ArrowLeft, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { GoldIcon, type GoldIconName } from "@/components/ui/gold-icon";

// The five tracks of the reference. Each opens the course list filtered to match.
const tracks: { title: string; text: string; icon: GoldIconName; query: Record<string, string> }[] = [
  { title: "مبتدی", text: "شروعی آسان و مطمئن", icon: "abc", query: { level: "A1" } },
  { title: "گرامر پایه", text: "آشنایی با اصول گرامر", icon: "book", query: { level: "A2", topic: "گرامر" } },
  { title: "مکالمه روزمره", text: "مکالمه در موقعیت‌های واقعی", icon: "headphones", query: { topic: "مکالمه" } },
  { title: "گرامر پیشرفته", text: "تسلط بر قواعد پیشرفته", icon: "chart", query: { level: "C1", topic: "گرامر" } },
  { title: "مکالمه پیشرفته", text: "صحبت روان و حرفه‌ای", icon: "trophy", query: { level: "C1", topic: "مکالمه" } },
];

// Phones follow the reference's two-by-two order; wider screens keep the list order.
const phoneOrder = ["order-1 lg:order-none", "order-4 lg:order-none", "order-3 lg:order-none", "order-2 lg:order-none", "order-5 hidden lg:order-none lg:block"];

export function CourseTracks() {
  return (
    <section aria-labelledby="tracks" className="mx-auto mt-3 w-full max-w-[104rem] px-3 sm:px-9 lg:mt-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="tracks" className="section-title !text-lg sm:!text-2xl">دوره‌های آموزشی ما</h2>
        <Link href="/courses" className="flex min-h-11 items-center gap-1 text-xs font-bold text-accent sm:text-sm">
          مشاهده همه دوره‌ها
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
      </div>
      <ul className="mt-1 grid grid-cols-2 gap-2.5 lg:grid-cols-5 lg:gap-4">
        {tracks.map((track, i) => (
          // The reference shows four on a phone and all five on wider screens.
          <li key={track.title} className={phoneOrder[i]}>
            <Link href={{ pathname: "/courses", query: track.query }} className="panel relative flex h-full min-h-20 items-center gap-2 p-2.5 transition hover:-translate-y-0.5 hover:border-gold lg:flex-col lg:justify-center lg:min-h-[7.75rem] lg:gap-1 lg:p-2.5 lg:text-center">
              <GoldIcon name={track.icon} className="size-9 shrink-0 lg:size-13" />
              <span className="min-w-0 flex-1 pb-3 lg:flex-none lg:px-11 lg:pb-0">
                <span className="block text-[0.8rem] font-extrabold sm:text-base lg:text-lg">{track.title}</span>
                <span className="block text-[0.65rem] leading-4 lg:mt-1 text-muted sm:text-xs">{track.text}</span>
              </span>
              <span className="absolute bottom-1.5 left-1.5 grid size-6 lg:bottom-4 lg:left-3 lg:size-10 place-items-center rounded-full border border-line bg-orb text-white">
                <ArrowLeft aria-hidden className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
