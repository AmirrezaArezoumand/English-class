import { Hero } from "@/components/home/hero";
import { PopularCourses } from "@/components/home/popular-courses";
import { QuickAccess } from "@/components/home/quick-access";
import { Stats } from "@/components/home/stats";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Stats />
      <PopularCourses />
      <QuickAccess />
    </>
  );
}
