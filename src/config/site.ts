/** The only place the site's brand is defined. Rename here. */
export const site = {
  name: "EnglishPro",
  tagline: "آموزش زبان انگلیسی",
  description: "آموزش آنلاین و حضوری زبان انگلیسی از سطح مبتدی تا پیشرفته",
} as const;

export const mainNav = [
  { href: "/", label: "خانه" },
  { href: "/courses", label: "دوره‌ها" },
  { href: "/classes", label: "برنامه کلاس‌ها" },
  { href: "/resources", label: "منابع رایگان" },
  { href: "/blog", label: "بلاگ آموزشی" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
] as const;
