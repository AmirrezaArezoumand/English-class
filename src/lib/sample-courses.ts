import { BookOpen, GraduationCap, MessagesSquare, Sprout, type LucideIcon } from "lucide-react";
import type { StaticImageData } from "next/image";
import conversation from "@/assets/images/course-conversation.webp";
import grammar from "@/assets/images/course-grammar.webp";
import ielts from "@/assets/images/course-ielts.webp";
import london from "@/assets/images/course-london.webp";

export type SampleCourse = {
  slug: string;
  title: string;
  summary: string;
  tag: string;
  sessions: number;
  icon: LucideIcon;
  image: StaticImageData;
};

/** Placeholder content until courses come from the database (phase 3). */
export const sampleCourses: SampleCourse[] = [
  { slug: "from-zero", title: "یادگیری انگلیسی از صفر", summary: "مناسب برای شروع یادگیری", tag: "مقدماتی", sessions: 12, icon: Sprout, image: london },
  { slug: "conversation", title: "دوره مکالمه کاربردی", summary: "تمرین مکالمه در موقعیت‌های واقعی", tag: "مکالمه", sessions: 14, icon: MessagesSquare, image: conversation },
  { slug: "ielts", title: "آمادگی آزمون IELTS", summary: "استراتژی، تمرین و شبیه‌سازی آزمون", tag: "آزمون", sessions: 16, icon: GraduationCap, image: ielts },
  { slug: "grammar", title: "گرامر به زبان ساده", summary: "یادگیری اصولی و کاربردی گرامر", tag: "گرامر", sessions: 10, icon: BookOpen, image: grammar },
];
