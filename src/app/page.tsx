import { CallToAction } from "@/components/home/call-to-action";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { Highlights } from "@/components/home/highlights";
import { LearningPath } from "@/components/home/learning-path";
import { PopularCourses } from "@/components/home/popular-courses";
import { QuickAccess } from "@/components/home/quick-access";
import { Stats } from "@/components/home/stats";
import styles from "@/components/home/Home.module.css";

export default function HomePage() {
  return (
    <>
      <div className={styles.dashboard}>
        <Hero />
        <Highlights />
        <LearningPath />
      </div>
      <Stats />
      <PopularCourses />
      <QuickAccess />
      <CallToAction />
      <Faq />
    </>
  );
}
