import { CallToAction } from "@/components/home/call-to-action";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { LearningPath } from "@/components/home/learning-path";
import { PopularCourses } from "@/components/home/popular-courses";
import { QuickAccess } from "@/components/home/quick-access";
import { SkillTiles } from "@/components/home/skill-tiles";
import { Stats } from "@/components/home/stats";

export default function HomePage() {
  return (
    <>
      <Hero />
      <SkillTiles />
      <Stats />
      <PopularCourses />
      <QuickAccess />
      <LearningPath />
      <CallToAction />
      <Faq />
    </>
  );
}
