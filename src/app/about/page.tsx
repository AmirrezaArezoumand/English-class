import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/home/faq";
import { Stats } from "@/components/home/stats";
import { RichText } from "@/features/content/rich-text";
import { getSetting } from "@/features/content/store";

export const metadata: Metadata = { title: "درباره من" };

export default async function AboutPage() {
  const [about, home] = await Promise.all([getSetting("about"), getSetting("home")]);
  return (
    <article className="container-page max-w-3xl space-y-6 py-12">
      <h1 className="text-3xl font-black">{about.title}</h1>
      {home.heroPhotoKey && (
        // Served through a signed redirect, which next/image cannot optimise.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/media/hero?v=${encodeURIComponent(home.heroPhotoKey)}`} alt="مدرس زبان انگلیسی" className="card max-h-[28rem] w-full object-cover object-top" />
      )}
      {about.body ? <RichText source={about.body} /> : <p className="text-muted">این صفحه به‌زودی تکمیل می‌شود.</p>}
      <Link href="/placement" className="btn btn-primary">شروع تعیین سطح</Link>
      <Stats />
      <Faq />
    </article>
  );
}
