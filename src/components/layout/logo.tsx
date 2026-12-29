import Link from "next/link";
import { GoldIcon } from "@/components/ui/gold-icon";
import { site } from "@/config/site";

export function Logo() {
  const [first, ...rest] = site.name.split(" ");
  return (
    <Link href="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <GoldIcon name="book" className="size-9 fill-(--logo) sm:size-11" />
      <span className="leading-tight">
        <span dir="ltr" className="block whitespace-nowrap text-sm font-black min-[390px]:text-base sm:text-lg">
          {first} <span className="text-accent">{rest.join(" ")}</span>
        </span>
        <span className="block text-[0.65rem] text-muted sm:text-xs">{site.tagline}</span>
      </span>
    </Link>
  );
}
