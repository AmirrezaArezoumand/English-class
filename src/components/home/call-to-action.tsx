import { ChevronLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import london from "@/assets/images/course-london.jpg";
import { getSetting } from "@/features/content/store";

export async function CallToAction() {
  const { ctaTitle, ctaText } = await getSetting("home");
  return (
    <section aria-labelledby="cta" className="container-page mt-20">
      <div className="theme-dark relative isolate overflow-hidden rounded-[2rem] border border-gold/40 bg-bg px-6 py-12 text-text sm:px-12">
        <Image src={london} alt="" fill sizes="(min-width: 1152px) 1100px, 100vw" className="-z-20 object-cover object-left opacity-70" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-l from-bg via-bg/85 to-transparent" />
        <h2 id="cta" className="max-w-md text-2xl font-black leading-[1.7] sm:text-3xl">{ctaTitle}</h2>
        <p className="mt-2 max-w-md text-sm leading-7 text-muted">{ctaText}</p>
        <Link href="/placement" className="btn btn-primary mt-6">
          شروع تعیین سطح
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}
