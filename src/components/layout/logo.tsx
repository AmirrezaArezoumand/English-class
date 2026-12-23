import { BookOpen, Sparkle } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" dir="ltr">
      <span className="relative pt-2 text-gold">
        <Sparkle aria-hidden className="absolute -top-0.5 left-1/2 size-3 -translate-x-1/2 fill-current" />
        <BookOpen aria-hidden className="size-9" strokeWidth={1.75} />
      </span>
      <span className="leading-tight">
        <span className="block text-base font-extrabold sm:text-lg">{site.name}</span>
        <span className="block text-xs text-muted">{site.tagline}</span>
      </span>
    </Link>
  );
}
