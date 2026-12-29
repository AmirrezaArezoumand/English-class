import { LayoutGrid, Play } from "lucide-react";
import Link from "next/link";
import { getSetting } from "@/features/content/store";
import { ThemeDots } from "./theme-dots";
import styles from "./Home.module.css";

export async function Hero() {
  const { badge, titleLine1, titleLine2, titleLine3, subtitle, heroPhotoKey } = await getSetting("home");
  const longHeading = (titleLine1 + titleLine2 + titleLine3).length > 32;
  return (
    <section aria-labelledby="welcome" className={styles.hero}>
      {heroPhotoKey ? (
        <img src={`/media/hero?v=${encodeURIComponent(heroPhotoKey)}`} fetchPriority="high"
          className={styles.teacher} alt="مدرس زبان انگلیسی" />
      ) : <div aria-hidden className={styles.panorama} />}
      <div className={styles.heroCopy}>
        {badge && <p className={styles.badge}>{badge}</p>}
        <h1 id="welcome" className={longHeading ? styles.long : undefined}>
          <span>{titleLine1}</span> <em>{titleLine2}</em> {titleLine3}
        </h1>
        <p className={styles.subtitle}>{subtitle}</p>
        <div className={styles.actions}>
          <Link href="/placement" className={styles.cta}>
            <Play fill="currentColor" aria-hidden /> شروع یادگیری
          </Link>
          <Link href="/courses" className={styles.secondary}>
            <LayoutGrid aria-hidden fill="currentColor" /> مشاهده دوره‌ها
          </Link>
        </div>
      </div>
      <span className={styles.signature} aria-hidden />
      <ThemeDots />
    </section>
  );
}
