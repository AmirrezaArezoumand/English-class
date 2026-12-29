import { ChevronLeft, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  title: string;
  summary: string;
  tag: string;
  /** The price or the number of sessions. */
  meta: ReactNode;
  icon: LucideIcon;
  /** An image that fills its parent, if the course has one. */
  image?: ReactNode;
};

/**
 * A course in a list. On phones it is a wide row (icon, text, curved picture) as in the
 * reference design; from the small breakpoint up it is a card with the picture on top.
 */
export function CourseTile({ href, title, summary, tag, meta, icon: Icon, image }: Props) {
  return (
    <Link href={href} className="card group flex h-full min-h-32 overflow-hidden transition hover:border-gold motion-safe:hover:-translate-y-1 sm:flex-col">
      <span className="icon-tile ms-3 hidden self-center min-[360px]:grid sm:!hidden">
        <Icon aria-hidden className="size-6" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3 sm:justify-start sm:p-4">
        <h3 className="line-clamp-2 text-[0.95rem] font-extrabold leading-7 sm:text-base">{title}</h3>
        <p className="line-clamp-2 text-xs leading-5 text-muted sm:leading-6">{summary}</p>
        <div className="flex items-center justify-between gap-2 pt-1 sm:mt-auto sm:pt-2">
          <div className="text-xs font-bold text-muted sm:text-sm">{meta}</div>
          <span className="hidden h-8 w-11 place-items-center rounded-full bg-gold text-ink sm:grid">
            <ChevronLeft aria-hidden className="size-4" strokeWidth={3} />
          </span>
        </div>
      </div>
      <div className="relative w-[36%] max-w-44 shrink-0 bg-gradient-to-br from-brand to-surface-2 [clip-path:ellipse(112%_170%_at_0%_100%)] sm:order-first sm:aspect-[2/1] sm:w-full sm:max-w-none sm:[clip-path:none]">
        {image}
        <span className="absolute left-2 top-2 max-w-[80%] truncate rounded-full bg-gold px-2.5 py-0.5 text-[0.65rem] font-bold text-ink sm:left-auto sm:right-3 sm:top-3 sm:text-xs">{tag}</span>
        <span className="absolute bottom-2 left-2 grid h-7 w-10 place-items-center rounded-full bg-gold text-ink shadow-md shadow-black/30 sm:hidden">
          <ChevronLeft aria-hidden className="size-4" strokeWidth={3} />
        </span>
      </div>
    </Link>
  );
}
