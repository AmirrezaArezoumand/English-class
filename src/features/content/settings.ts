import { z } from "zod";

/** Every editable text of the site, with the value it has until the admin changes it. */
const line = (max: number) => z.string().trim().max(max);
const pair = z.object({ title: line(80), text: line(400) });
const question = z.object({ q: line(150), a: line(600) });
const stat = z.object({ label: line(40), value: line(20), isVisible: z.boolean() });

export const homeSchema = z.object({
  badge: line(60),
  titleLine1: line(30),
  titleLine2: line(30),
  titleLine3: line(30),
  subtitle: line(200),
  heroPhotoKey: z.string().nullable(),
  cardTitle: line(60),
  benefits: z.array(line(60)).max(4),
  facts: z.array(pair).max(4),
  steps: z.array(pair).max(4),
  ctaTitle: line(80),
  ctaText: line(200),
  faq: z.array(question).max(8),
  stats: z.array(stat).max(4),
});
export const aboutSchema = z.object({ title: line(80), body: line(8000) });
export const contactSchema = z.object({
  intro: line(400),
  phone: line(20),
  email: line(80),
  instagram: line(40),
  telegram: line(40),
  address: line(200),
});

export type Home = z.infer<typeof homeSchema>;
export type About = z.infer<typeof aboutSchema>;
export type Contact = z.infer<typeof contactSchema>;

export const SETTINGS = {
  home: {
    schema: homeSchema,
    fallback: {
      badge: "آموزش حرفه‌ای زبان انگلیسی",
      titleLine1: "انگلیسی را",
      titleLine2: "حرفه‌ای و کاربردی",
      titleLine3: "یاد بگیر",
      subtitle: "آموزش آنلاین و حضوری، از سطح مبتدی تا پیشرفته، با روش‌های مدرن و نتیجه‌محور",
      heroPhotoKey: null,
      cardTitle: "از پایه تا مکالمه روان",
      benefits: ["تقویت مکالمه و اعتمادبه‌نفس", "افزایش دایره واژگان", "بهبود گرامر به زبان ساده", "آمادگی IELTS و TOEFL"],
      facts: [
        { title: "آنلاین و حضوری", text: "شیوه‌ی کلاس" },
        { title: "مبتدی تا پیشرفته", text: "همه‌ی سطح‌ها" },
        { title: "تعیین سطح", text: "رایگان" },
        { title: "IELTS و TOEFL", text: "آمادگی آزمون" },
      ],
      steps: [
        { title: "تعیین سطح", text: "یک متن کوتاه می‌نویسی و بعد مصاحبه‌ی زنده داری تا سطحت مشخص شود." },
        { title: "انتخاب دوره", text: "دوره یا کلاس زنده‌ی مناسب سطح و هدفت را انتخاب می‌کنی." },
        { title: "تمرین و کلاس", text: "درس ویدیویی می‌بینی، آزمون و تکلیف انجام می‌دهی و در کلاس حرف می‌زنی." },
        { title: "گواهی پایان دوره", text: "با کامل‌کردن دوره، گواهی قابل اعتبارسنجی می‌گیری." },
      ],
      ctaTitle: "اولین قدم: سطح زبانت را بشناس",
      ctaText: "تعیین سطح رایگان است و مسیر مناسب تو را نشان می‌دهد.",
      faq: [
        { q: "از چه سطحی می‌توانم شروع کنم؟", a: "از هر سطحی. دوره‌ها از مبتدی تا پیشرفته‌اند و تعیین سطح کمک می‌کند نقطه‌ی شروعت مشخص شود." },
        { q: "کلاس‌ها آنلاین‌اند یا حضوری؟", a: "هر دو شیوه ارائه می‌شود." },
        { q: "تعیین سطح هزینه دارد؟", a: "نه، تعیین سطح رایگان است." },
        { q: "برای ثبت‌نام چه چیزی لازم است؟", a: "فقط شماره موبایل؛ کد ورود برایت ارسال می‌شود." },
      ],
      // Hidden until real numbers are entered.
      stats: ["زبان‌آموز", "دوره تخصصی", "سال تجربه تدریس", "رضایت کاربران"].map((label) => ({ label, value: "", isVisible: false })),
    } satisfies Home as Home,
  },
  about: { schema: aboutSchema, fallback: { title: "درباره من", body: "" } satisfies About as About },
  contact: {
    schema: contactSchema,
    fallback: { intro: "سؤالی دارید؟ پیام بگذارید تا با شما تماس بگیریم.", phone: "", email: "", instagram: "", telegram: "", address: "" } satisfies Contact as Contact,
  },
};
export type SettingKey = keyof typeof SETTINGS;
export type SettingValue<K extends SettingKey> = (typeof SETTINGS)[K]["fallback"];

/** A stored value that is missing fields (saved by an older version) is completed from the defaults. */
export function readSetting<K extends SettingKey>(key: K, stored: unknown): SettingValue<K> {
  const { schema, fallback } = SETTINGS[key];
  const parsed = schema.safeParse({ ...fallback, ...(stored && typeof stored === "object" ? stored : {}) });
  return (parsed.success ? parsed.data : fallback) as SettingValue<K>;
}

export const visibleStats = (stats: Home["stats"]) => stats.filter((s) => s.isVisible && s.label && s.value);
