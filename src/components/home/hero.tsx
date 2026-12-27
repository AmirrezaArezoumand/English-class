import { Check, ChevronLeft, CirclePlay, Globe, GraduationCap, Layers, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import london from "@/assets/images/course-london.jpg";
import teacher from "@/assets/images/hero-teacher.jpg";
import { getSetting } from "@/features/content/store";

// Icons stay in code; their texts are edited in the admin panel.
const factIcons = [Globe, Layers, TrendingUp, GraduationCap];

export async function Hero() {
  const home = await getSetting("home");
  const facts = home.facts.map((fact, i) => ({ ...fact, icon: factIcons[i] })).filter((fact) => fact.title);
  const benefits = home.benefits.filter(Boolean);
  return (
    // The photo is dark, so the hero keeps the dark palette in both themes.
    <section className="theme-dark relative isolate overflow-hidden bg-bg text-text">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_75%_20%,#4b2580_0%,transparent_70%)]" />
      <div className="absolute left-0 top-0 -z-10 h-[24rem] w-[78%] sm:h-[30rem] sm:w-[60%] lg:h-full lg:w-[44%] [mask-image:linear-gradient(to_right,black_55%,transparent),linear-gradient(to_bottom,black_70%,transparent)] [mask-composite:intersect]">
        {home.heroPhotoKey ? (
          // Served through a signed redirect, which next/image cannot optimise.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/media/hero?v=${encodeURIComponent(home.heroPhotoKey)}`} alt="مدرس زبان انگلیسی" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[55%_top]" />
        ) : (
          <Image src={teacher} alt="مدرس زبان انگلیسی" fill priority sizes="(min-width: 1024px) 44vw, 78vw" className="object-cover object-[55%_top]" />
        )}
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 pt-8 sm:px-6 lg:grid-cols-[19rem_1fr_minmax(0,30%)] lg:items-center lg:pt-12">
        {/* In right-to-left order: text sits in the middle on desktop, the card on the right. */}
        <div className="order-1 flex min-h-[21rem] w-[62%] flex-col justify-end sm:w-1/2 lg:order-2 lg:min-h-0 lg:w-auto">
          <p className="mb-4 w-fit rounded-full border border-brand bg-brand/30 px-4 py-1.5 text-xs font-bold sm:text-sm">{home.badge}</p>
          <h1 className="text-[1.75rem] font-black leading-[1.55] sm:text-5xl sm:leading-[1.45] lg:text-[2.5rem] xl:text-6xl xl:leading-[1.4]">
            {home.titleLine1}
            <br />
            {home.titleLine2}
            <br />
            <span className="relative inline-block">
              {home.titleLine3}
              <svg aria-hidden viewBox="0 0 120 12" preserveAspectRatio="none" className="ribbon absolute -bottom-2 right-0 h-3 w-full" fill="none">
                <path pathLength={1} d="M118 7C80 2 40 3 3 10" stroke="var(--color-gold)" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-muted sm:text-base sm:leading-8">
            {home.subtitle}
          </p>
        </div>

        <div className="order-2 grid grid-cols-2 gap-2.5 text-[clamp(0.8rem,3.8vw,1rem)] lg:hidden">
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
            <h2 className="text-lg font-extrabold leading-8">{home.cardTitle}</h2>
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

      {/* Phone ribbon, traced from the mobile reference. It sits in the flow, between the buttons and the tiles. */}
      <svg aria-hidden viewBox="3 66 331 56" preserveAspectRatio="none" className="mt-1 block aspect-[331/56] w-full sm:hidden">
        <path className="page-fill" d="M3 99C28 110 60 118.7 98 118.7C200 118.7 250 102 292 102C305 102 320 104 334 108V123H3Z" />
        <path d="M3 70C30 93 70 113.5 115 113.5C190 113.5 230 74.5 288 74.5C305 74.5 320 79 334 86V108C320 104 305 102 292 102C250 102 200 118.7 98 118.7C60 118.7 28 110 3 99Z" fill="#3b225f" />
        <path d="M3 70C30 93 70 113.5 115 113.5C190 113.5 230 74.5 288 74.5C305 74.5 320 79 334 86" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" strokeOpacity="0.75" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* Layered ribbon from the reference; the last layer matches the page background. */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-px hidden h-28 w-full sm:block">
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
      <Link href="/placement" className="btn btn-primary min-h-13 whitespace-nowrap px-2 shadow-lg shadow-gold/25 lg:min-h-11 lg:px-10">
        شروع یادگیری
        <ChevronLeft aria-hidden className="size-4" />
      </Link>
      <Link href="/courses" className="btn btn-secondary min-h-13 whitespace-nowrap bg-white/5 px-2 lg:min-h-11 lg:px-6">
        <CirclePlay aria-hidden className="size-5 shrink-0" />
        معرفی دوره‌ها
      </Link>
    </>
  );
}
