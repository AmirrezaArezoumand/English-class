import { ChartNoAxesColumnIncreasing, Check, ClipboardCheck, Play, Trophy } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";
import { getSetting } from "@/features/content/store";
import { WhyScene } from "./scenery";

const icons = [Play, ClipboardCheck, ChartNoAxesColumnIncreasing, Trophy];

/** "Your learning path" and "Why us": stacked on phones, side by side on desktop. */
export async function Journey() {
  const home = await getSetting("home");
  const steps = home.steps.filter((step) => step.title);
  const reasons = home.benefits.filter(Boolean);
  return (
    <div className="mx-auto mt-3 grid w-full max-w-[104rem] gap-3 px-3 sm:px-9 lg:mt-5 lg:grid-cols-[1fr_1.2fr] lg:gap-8">
      <section aria-labelledby="path" className="lg:panel lg:order-2 lg:px-4 lg:py-3">
        <h2 id="path" className="section-title !text-lg sm:!text-2xl">مسیر یادگیری شما</h2>
        <ol className="panel mt-1.5 flex items-start justify-between px-2 py-2.5 lg:mt-2 lg:py-0 lg:border-0 lg:bg-none lg:shadow-none">
          {steps.map((step, i) => {
            const Icon = icons[i];
            return (
              <li key={step.title} className="relative flex flex-1 flex-col items-center gap-1 text-center">
                <span className="grid size-11 place-items-center rounded-full border-2 border-brand bg-surface-2 sm:size-14">
                  <Icon aria-hidden className="size-6" stroke="url(#gold-ui)" />
                </span>
                <span className="text-[0.62rem] font-bold sm:text-sm">{step.title}</span>
                {i < steps.length - 1 && (
                  <span aria-hidden className="absolute -left-3 top-5 w-6 border-t-2 border-dotted border-accent sm:-left-6 sm:top-7 sm:w-12" />
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="why" className="theme-dark panel relative isolate min-h-36 overflow-hidden text-text lg:order-1">
        <div className="absolute inset-y-0 left-0 -z-10 w-[68%] [mask-image:linear-gradient(to_right,black_55%,transparent)]">
          <WhyScene className="size-full" />
        </div>
        <div className="ms-0 me-auto w-[62%] p-3 sm:px-6 sm:py-4">
          <h2 id="why" className="whitespace-nowrap text-sm font-black sm:text-2xl">
            چرا <bdi className="text-accent">{site.name}</bdi> ؟
          </h2>
          <ul className="mt-2 space-y-1 text-[0.68rem] sm:text-sm">
            {reasons.map((reason) => (
              <li key={reason} className="flex items-center gap-2">
                <Check aria-hidden className="size-4 shrink-0 text-accent" strokeWidth={3} />
                {reason}
              </li>
            ))}
          </ul>
        </div>
        <Link href="/about" className="btn btn-primary absolute bottom-3 left-3 !min-h-9 px-5 text-xs">
          بیشتر بدانید
        </Link>
      </section>
    </div>
  );
}
