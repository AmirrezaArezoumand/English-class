import { CourseTracks } from "@/components/home/course-tracks";
import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { Journey } from "@/components/home/journey";

export default function HomePage() {
  return (
    <>
      <Hero />
      <CourseTracks />
      <Features />
      <Journey />
    </>
  );
}
