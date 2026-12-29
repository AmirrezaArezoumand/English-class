import { getSetting } from "@/features/content/store";
import { site } from "@/config/site";
import { HeroPhone, HeroWide } from "./scenery";
import { HeroSlides, type Slide } from "./hero-slides";

export async function Hero() {
  const home = await getSetting("home");
  const slides: Slide[] = [
    { before: home.titleLine1, gold: home.titleLine2, after: home.titleLine3, text: home.subtitle, action: { href: "/placement", label: "شروع یادگیری" } },
    { before: "اول", gold: "سطح زبانت", after: "رو بشناس!", text: "تعیین سطح رایگان است: یک متن کوتاه می‌نویسی و بعد مصاحبه‌ی زنده داری.", action: { href: "/placement", label: "شروع تعیین سطح" } },
    { before: "کلاس‌های", gold: "زنده", after: "در راه‌اند!", text: "برنامه‌ی کلاس‌ها را ببین و جای خودت را رزرو کن.", action: { href: "/classes", label: "برنامه‌ی کلاس‌ها" } },
  ];
  // Drawn on the server, so none of the artwork is part of the browser's JavaScript.
  const art = (
    <>
      <HeroPhone title={site.name} className="size-full sm:hidden" />
      <HeroWide title={site.name} className="hidden size-full sm:block" />
    </>
  );
  return <HeroSlides slides={slides} art={art} />;
}
