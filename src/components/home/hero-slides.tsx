"use client";

import { LayoutGrid, Play } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";

export type Slide = { before: string; gold: string; after: string; text: string; action: { href: string; label: string } };

export function HeroSlides({ slides, art }: { slides: Slide[]; art: ReactNode }) {
  const [current, setCurrent] = useState(0);
  const slide = slides[current];
  return (
    // The artwork is dark, so the hero keeps the dark palette in both themes.
    <section aria-roledescription="carousel" className="mx-auto w-full max-w-[104rem] px-3 sm:px-9">
      <div className="theme-dark panel relative isolate min-h-60 overflow-hidden text-text sm:min-h-[20rem] lg:min-h-[19rem]">
        <div className="absolute inset-y-0 right-0 -z-10 w-[62%] sm:left-0 sm:right-auto [mask-image:linear-gradient(to_right,transparent,black_35%)] sm:w-[53%] sm:[mask-image:linear-gradient(to_right,black_72%,transparent)]">
          {art}
        </div>

        {/* Right-to-left: the text column starts at the right edge. */}
        <div aria-live="polite" className="ms-auto flex w-[57%] flex-col items-start gap-2 pb-9 pl-1 pr-2 pt-4 sm:ms-0 sm:w-1/2 sm:gap-4 sm:px-10 sm:pt-8 lg:w-[48%] lg:items-center lg:pt-6 lg:text-center">
          <h1 className="text-[clamp(1.1rem,5.6vw,1.6rem)] font-black leading-[1.65] sm:text-4xl sm:leading-[1.6] xl:whitespace-nowrap xl:text-5xl xl:leading-[1.6]">
            {slide.before}
            <br className="sm:hidden" /> <span className="text-highlight">{slide.gold}</span> {slide.after}
          </h1>
          <p className="max-w-md text-[0.68rem] leading-5 sm:text-base sm:leading-8">{slide.text}</p>
          <div className="flex gap-3 max-sm:self-end sm:mt-1">
            <Link href={slide.action.href} className="btn btn-primary whitespace-nowrap px-4 text-xs sm:min-h-12 sm:px-8 sm:text-base">
              <Play aria-hidden className="size-4 -scale-x-100 fill-current" />
              {slide.action.label}
            </Link>
            <Link href="/courses" className="btn btn-secondary hidden min-h-12 whitespace-nowrap sm:inline-flex">
              <LayoutGrid aria-hidden className="size-4" />
              مشاهده دوره‌ها
            </Link>
          </div>
        </div>

        <p aria-hidden dir="ltr" className="font-script absolute bottom-12 right-6 hidden -rotate-6 text-center text-2xl leading-7 text-script min-[1500px]:block">
          Dream Bigger
          <br />
          Speak Better
        </p>

        {/* Two silk ribbons sweeping along the bottom edge. */}
        <svg aria-hidden viewBox="0 0 1200 90" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full drop-shadow-[0_0_8px_var(--ribbon)] sm:h-20">
          <path d="M0 8C190 130 390 58 610 60S1010 92 1200 48v18C1010 108 800 76 610 76S210 142 0 34z" fill="var(--ribbon)" />
          <path d="M0 46C250 128 470 62 700 76s330 10 500-16v14c-190 48-310 40-500 26S260 126 0 72z" fill="var(--ribbon-2)" opacity="0.8" />
          <path d="M0 20C200 130 400 66 610 68S1000 98 1200 54" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.6" vectorEffect="non-scaling-stroke" />
        </svg>

        <div dir="ltr" className="absolute inset-x-0 bottom-0.5 flex justify-center sm:bottom-2">
          {slides.map((item, i) => (
            <button key={item.gold} type="button" onClick={() => setCurrent(i)} aria-label={`اسلاید ${i + 1}`} aria-current={i === current} className="group grid size-8 place-items-center">
              <span className="h-2.5 w-4 rounded-full bg-brand transition-all group-aria-[current=true]:w-6 group-aria-[current=true]:bg-gold" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
