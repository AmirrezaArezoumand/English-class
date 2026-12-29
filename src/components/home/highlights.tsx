import { ArrowLeft, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { getSetting } from "@/features/content/store";
import styles from "./Home.module.css";

// Each illustration uses its own row in the active theme's WebP sprite.
const categories = [
  { title: "مبتدی", text: "شروعی آسان و مطمئن", href: "/courses?level=A1", icon: 0 },
  { title: "گرامر پایه", text: "آشنایی با اصول گرامر", href: "/courses?q=گرامر&level=A1", icon: 3 },
  { title: "مکالمه روزمره", text: "مکالمه در موقعیت‌های واقعی", href: "/courses?q=مکالمه", icon: 2 },
  { title: "گزارش پیشرفت", text: "مشاهدهٔ روند یادگیری", href: "/panel#progress", icon: 1, desktop: true },
  { title: "دستیابی به پیشرفت", text: "همه دستاوردهای شما", href: "/panel#certificates", icon: 4, desktop: true },
  { title: "گرامر پیشرفته", text: "تسلط بر قواعد پیشرفته", href: "/courses?q=گرامر&level=C1", icon: 1, mobile: true },
];

export async function Highlights() {
  const { facts } = await getSetting("home");
  const benefits = [...facts, { title: "آموزش با کیفیت", text: "و استاندارد جهانی" }];
  return (
    <>
      {/* Keep the illustrated icon edges soft where they meet the glass. */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <defs>
          <filter id="ep-blue" colorInterpolationFilters="sRGB">
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  4 2 -1 1 -1.32" />
          </filter>
          <filter id="ep-purple" colorInterpolationFilters="sRGB">
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  2 3 0 1 -2.02" />
          </filter>
          <filter id="ep-sign" colorInterpolationFilters="sRGB">
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  2 0 0 1 -1.6" />
          </filter>
        </defs>
      </svg>
      <section aria-labelledby="courses">
        <div className={styles.heading}>
          <h2 className={styles.title} id="courses">دوره‌های آموزشی ما</h2>
          <Link href="/courses">مشاهده همه دوره‌ها <ChevronLeft aria-hidden strokeWidth={4} /></Link>
        </div>
        <ul className={styles.tiles}>
          {categories.map(({ title, text, href, icon, desktop, mobile }) => (
            <li key={title} className={desktop ? styles.desktop : mobile ? styles.mobile : undefined}>
              <Link href={href} className={styles.tile}>
                <span aria-hidden className={styles.icon} style={{ "--tile": icon } as React.CSSProperties} />
                <span className={styles.labels}><strong>{title}</strong><span>{text}</span></span>
                <span className={styles.arrow}><ArrowLeft aria-hidden strokeWidth={3.5} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <ul className={styles.facts} aria-label="ویژگی‌های دوره‌ها">
        {benefits.map(({ title, text }, index) => title && (
          <li key={index} className={index === facts.length ? styles.desktop : undefined}>
            <span className={styles.icon} aria-hidden style={{ "--tile": index } as React.CSSProperties} />
            <span>{title} <br />{text}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
