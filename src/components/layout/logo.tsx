import { BookOpen } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" dir="ltr">
      <BookOpen aria-hidden className="size-9 text-gold" strokeWidth={1.75} />
      <span className="leading-tight">
        <span className="block text-base font-extrabold sm:text-lg">{site.name}</span>
        <span className="block text-xs text-muted">{site.tagline}</span>
      </span>
    </Link>
  );
}
