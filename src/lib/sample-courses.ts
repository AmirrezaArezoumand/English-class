import { BookOpen, GraduationCap, MessagesSquare, Sprout, type LucideIcon } from "lucide-react";

export type SampleCourse = {
  slug: string;
  title: string;
  summary: string;
  tag: string;
  sessions: number;
  icon: LucideIcon;
};

/** Placeholder content until courses come from the database (phase 3). */
export const sampleCourses: SampleCourse[] = [
  { slug: "from-zero", title: "یادگیری انگلیسی از صفر", summary: "مناسب برای شروع یادگیری", tag: "مقدماتی", sessions: 12, icon: Sprout },
  { slug: "conversation", title: "دوره مکالمه کاربردی", summary: "تمرین مکالمه در موقعیت‌های واقعی", tag: "مکالمه", sessions: 14, icon: MessagesSquare },
  { slug: "ielts", title: "آمادگی آزمون IELTS", summary: "استراتژی، تمرین و شبیه‌سازی آزمون", tag: "آزمون", sessions: 16, icon: GraduationCap },
  { slug: "grammar", title: "گرامر به زبان ساده", summary: "یادگیری اصولی و کاربردی گرامر", tag: "گرامر", sessions: 10, icon: BookOpen },
];
