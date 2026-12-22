import { Check, ChevronLeft, CirclePlay, UserRound } from "lucide-react";
import Link from "next/link";

const benefits = ["تقویت مکالمه و اعتمادبه‌نفس", "افزایش دایره واژگان", "گرامر به زبان ساده", "آمادگی IELTS و TOEFL"];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-10 pb-24 pt-10 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div>
          <h1 className="text-4xl font-black leading-[1.5] sm:text-5xl sm:leading-[1.45]">
            انگلیسی را حرفه‌ای و کاربردی یاد بگیر
          </h1>
          <p className="mt-5 max-w-md text-base leading-8 text-muted">
            آموزش آنلاین و حضوری، از سطح مبتدی تا پیشرفته، با روش‌های مدرن و نتیجه‌محور
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/placement" className="btn btn-primary">
              شروع یادگیری
              <ChevronLeft aria-hidden className="size-4" />
            </Link>
            <Link href="/courses" className="btn btn-secondary">
              <CirclePlay aria-hidden className="size-5" />
              معرفی دوره‌ها
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          {/* Placeholder until the teacher's real photo is uploaded. */}
          <div role="img" aria-label="جای عکس مدرس" className="grid aspect-[4/3] place-items-center rounded-t-[10rem] rounded-b-3xl bg-gradient-to-b from-brand to-ink">
            <span className="flex flex-col items-center gap-2 text-sm text-white">
              <UserRound aria-hidden className="size-20" strokeWidth={1} />
              عکس مدرس
            </span>
          </div>
          <div className="relative mx-4 -mt-10 rounded-3xl border border-line bg-surface p-5 shadow-xl">
            <h2 className="font-extrabold">از پایه تا مکالمه روان</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <Check aria-hidden className="size-4 shrink-0 text-accent" strokeWidth={3} />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* The gold-edged ribbon from the reference design. */}
      <svg aria-hidden className="ribbon pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full" viewBox="0 0 1440 80" preserveAspectRatio="none" fill="none">
        <path pathLength={1} d="M0 24C240 76 480 76 760 44S1220 4 1440 32" stroke="var(--color-gold)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path pathLength={1} d="M0 40C260 84 520 70 790 52S1230 24 1440 52" stroke="var(--color-brand)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
    </section>
  );
}
