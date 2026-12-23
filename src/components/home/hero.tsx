import { Check, ChevronLeft, CirclePlay, Globe, GraduationCap, Layers, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import london from "@/assets/images/course-london.jpg";
import teacher from "@/assets/images/hero-teacher.jpg";

const benefits = ["تقویت مکالمه و اعتمادبه‌نفس", "افزایش دایره واژگان", "بهبود گرامر به زبان ساده", "آمادگی IELTS و TOEFL"];

const facts = [
  { icon: Globe, title: "آنلاین و حضوری", text: "شیوه‌ی کلاس" },
  { icon: Layers, title: "مبتدی تا پیشرفته", text: "همه‌ی سطح‌ها" },
  { icon: TrendingUp, title: "تعیین سطح", text: "رایگان" },
  { icon: GraduationCap, title: "IELTS و TOEFL", text: "آمادگی آزمون" },
];

export function Hero() {
  return (
    // The photo is dark, so the hero keeps the dark palette in both themes.
    <section className="theme-dark relative isolate overflow-hidden bg-bg text-text">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_75%_20%,#4b2580_0%,transparent_70%)]" />
      <div className="absolute left-0 top-0 -z-10 h-[24rem] w-[78%] sm:h-[30rem] sm:w-[60%] lg:h-full lg:w-[44%] [mask-image:linear-gradient(to_right,black_55%,transparent),linear-gradient(to_bottom,black_70%,transparent)] [mask-composite:intersect]">
        <Image src={teacher} alt="مدرس زبان انگلیسی" fill priority sizes="(min-width: 1024px) 44vw, 78vw" className="object-cover object-[55%_top]" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 pt-8 sm:px-6 lg:grid-cols-[19rem_1fr_minmax(0,30%)] lg:items-center lg:pt-12">
        {/* In right-to-left order: text sits in the middle on desktop, the card on the right. */}
        <div className="order-1 flex min-h-[21rem] w-[62%] flex-col justify-end sm:w-1/2 lg:order-2 lg:min-h-0 lg:w-auto">
          <p className="mb-4 w-fit rounded-full border border-brand bg-brand/30 px-4 py-1.5 text-xs font-bold sm:text-sm">آموزش حرفه‌ای زبان انگلیسی</p>
          <h1 className="text-[1.75rem] font-black leading-[1.55] sm:text-5xl sm:leading-[1.45] lg:text-[2.5rem] xl:text-6xl xl:leading-[1.4]">
            انگلیسی را
            <br />
            حرفه‌ای و کاربردی
            <br />
            <span className="relative inline-block">
              یاد بگیر
              <svg aria-hidden viewBox="0 0 120 12" preserveAspectRatio="none" className="ribbon absolute -bottom-2 right-0 h-3 w-full" fill="none">
                <path pathLength={1} d="M118 7C80 2 40 3 3 10" stroke="var(--color-gold)" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-muted sm:text-base sm:leading-8">
            آموزش آنلاین و حضوری، از سطح مبتدی تا پیشرفته، با روش‌های مدرن و نتیجه‌محور
          </p>
        </div>

        <div className="order-2 flex flex-wrap gap-3 max-sm:pb-20 lg:hidden">
          <HeroButtons />
        </div>

        <aside className="glass order-3 hidden overflow-hidden shadow-2xl shadow-black/40 lg:order-1 lg:block">
          <div className="relative h-40">
            <Image src={london} alt="" fill sizes="19rem" className="object-cover" />
            <svg aria-hidden viewBox="0 0 300 40" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-10 w-full">
              <path d="M0 40C90 40 150 2 300 4V40Z" fill="var(--surface)" />
              <path d="M0 39C90 39 150 2 300 4" fill="none" stroke="var(--color-gold)" strokeWidth="3" />
            </svg>
          </div>
          <div className="bg-surface p-5">
            <h2 className="text-lg font-extrabold leading-8">از پایه تا مکالمه روان</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-md bg-gold text-ink">
                    <Check aria-hidden className="size-3.5" strokeWidth={4} />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Buttons live under the text on desktop. */}
        <div className="hidden lg:col-start-2 lg:row-start-2 lg:flex lg:gap-3">
          <HeroButtons />
        </div>
      </div>

      <ul className="relative z-10 mx-auto mt-10 hidden w-full max-w-4xl grid-cols-4 px-4 pb-24 sm:grid">
        {facts.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex flex-col items-center gap-1 border-line text-center sm:border-s sm:first:border-s-0">
            <Icon aria-hidden className="size-7 text-gold" />
            <span className="text-sm font-extrabold">{title}</span>
            <span className="text-xs text-muted">{text}</span>
          </li>
        ))}
      </ul>

      {/* Layered ribbon from the reference; the last layer matches the page background. */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-px h-20 w-full sm:h-28">
        <path d="M0 20C260 110 520 110 800 70S1240 10 1440 50V120H0Z" fill="#7c4dba" opacity="0.35" />
        <path d="M0 20C260 110 520 110 800 70S1240 10 1440 50" fill="none" stroke="var(--color-gold)" strokeWidth="2" vectorEffect="non-scaling-stroke" opacity="0.7" />
        <path className="page-fill" d="M0 70C300 125 560 100 840 92S1260 60 1440 90V120H0Z" />
      </svg>
    </section>
  );
}

function HeroButtons() {
  return (
    <>
      <Link href="/placement" className="btn btn-primary flex-1 lg:flex-none lg:px-10">
        شروع یادگیری
        <ChevronLeft aria-hidden className="size-4" />
      </Link>
      <Link href="/courses" className="btn btn-secondary flex-1 lg:flex-none">
        <CirclePlay aria-hidden className="size-5" />
        معرفی دوره‌ها
      </Link>
    </>
  );
}
