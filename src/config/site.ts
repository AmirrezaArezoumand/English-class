/** The only place the site's brand is defined. Rename here. */
export const site = {
  name: "English with AREZ",
  tagline: "آموزش زبان انگلیسی",
  description: "آموزش آنلاین و حضوری زبان انگلیسی از سطح مبتدی تا پیشرفته",
} as const;

export const mainNav = [
  { href: "/", label: "خانه" },
  { href: "/courses", label: "دوره‌ها" },
  { href: "/classes", label: "برنامه کلاس‌ها" },
  { href: "/resources", label: "منابع رایگان" },
  { href: "/blog", label: "بلاگ آموزشی" },
  { href: "/about", label: "درباره من" },
  { href: "/contact", label: "تماس با من" },
] as const;

/** Desktop header, as in the reference: some entries open a short list. */
export const headerNav: readonly { href: string; label: string; items?: readonly { href: string; label: string }[] }[] = [
  { href: "/", label: "صفحه اصلی" },
  { href: "/courses", label: "دوره‌ها", items: [{ href: "/courses", label: "همه‌ی دوره‌ها" }, { href: "/courses?level=A1", label: "مبتدی" }, { href: "/courses?topic=%DA%AF%D8%B1%D8%A7%D9%85%D8%B1", label: "گرامر" }, { href: "/courses?topic=%D9%85%DA%A9%D8%A7%D9%84%D9%85%D9%87", label: "مکالمه" }] },
  { href: "/classes", label: "آموزش‌ها", items: [{ href: "/classes", label: "کلاس‌های زنده" }, { href: "/placement", label: "تعیین سطح" }] },
  { href: "/resources", label: "منابع آموزشی", items: [{ href: "/resources", label: "منابع رایگان" }, { href: "/blog", label: "بلاگ آموزشی" }] },
  { href: "/about", label: "درباره ما", items: [{ href: "/about", label: "درباره مدرس" }, { href: "/verify", label: "اعتبارسنجی گواهی" }] },
  { href: "/contact", label: "تماس با ما" },
];
