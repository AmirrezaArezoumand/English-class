import type { Metadata } from "next";
import Link from "next/link";
import { RichText } from "@/features/content/rich-text";
import { getSetting } from "@/features/content/store";

export const metadata: Metadata = { title: "درباره ما" };

export default async function AboutPage() {
  const about = await getSetting("about");
  return (
    <article className="container-page max-w-3xl space-y-6 py-12">
      <h1 className="text-3xl font-black">{about.title}</h1>
      {about.body ? <RichText source={about.body} /> : <p className="text-muted">این صفحه به‌زودی تکمیل می‌شود.</p>}
      <Link href="/placement" className="btn btn-primary">شروع تعیین سطح</Link>
    </article>
  );
}
