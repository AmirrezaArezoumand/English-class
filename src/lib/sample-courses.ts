import { BookOpen, GraduationCap, MessagesSquare, Sprout, type LucideIcon } from "lucide-react";
import type { StaticImageData } from "next/image";
import conversation from "@/assets/images/course-conversation.jpg";
import grammar from "@/assets/images/course-grammar.jpg";
import ielts from "@/assets/images/course-ielts.jpg";
import london from "@/assets/images/course-london.jpg";
import type { LEVELS } from "@/features/courses/labels";

export type SampleCourse = {
  slug: string;
  title: string;
  summary: string;
  topic: string;
  level: (typeof LEVELS)[number];
  description: string;
  sessions: number;
  icon: LucideIcon;
  image: StaticImageData;
  exercise: { instruction: string; prompt: string; answer: string; explanation: string };
};

/** Local examples for the showcase. These never grant enrollment or start a checkout. */
export const sampleCourses: SampleCourse[] = [
  {
    slug: "from-zero", title: "یادگیری انگلیسی از صفر", summary: "سلام و احوال‌پرسی و معرفی خودتان به انگلیسی",
    topic: "مقدماتی", level: "A1", sessions: 12, icon: Sprout, image: london,
    description: "در اولین جلسه با یک هم‌کلاسی آشنا می‌شوید. با دو جملهٔ کوتاه نام خودتان را می‌گویید و می‌پرسید او اهل کجاست.",
    exercise: {
      instruction: "فرض کنید نامتان سارا است. به سؤال الکس جواب بدهید و از او بپرسید اهل کجاست.",
      prompt: "Hi, I’m Alex. What’s your name?",
      answer: "Hi, I’m Sara. Where are you from?",
      explanation: "برای معرفی خودتان می‌توانید از شکل کوتاه فعل استفاده کنید. حالا با نام خودتان به همین سؤال پاسخ بدهید.",
    },
  },
  {
    slug: "conversation", title: "مکالمه روزمره", summary: "سفارش غذا، خرید و پرسیدن نشانی در سفر",
    topic: "مکالمه", level: "A2", sessions: 14, icon: MessagesSquare, image: conversation,
    description: "در کافه می‌خواهید چای بدون شکر سفارش دهید. ابتدا درخواستتان را مؤدبانه مطرح می‌کنید و بعد سفارش را با جزئیات توضیح می‌دهید.",
    exercise: {
      instruction: "به پیشخدمت بگویید یک فنجان چای بدون شکر می‌خواهید.",
      prompt: "Good morning! What can I get you?",
      answer: "Could I have a cup of tea without sugar, please?",
      explanation: "شروع درخواست با «Could I have» آن را مؤدبانه‌تر می‌کند. یک بار دیگر این جمله را برای سفارش قهوه با شیر بگویید.",
    },
  },
  {
    slug: "ielts", title: "آمادگی آزمون IELTS", summary: "تمرین پاسخ‌های بخش گفتاری آیلتس با مثال و دلیل",
    topic: "آزمون", level: "B2", sessions: 16, icon: GraduationCap, image: ielts,
    description: "در بخش اول آزمون گفتاری، ممتحن دربارهٔ موضوعات آشنا سؤال می‌پرسد. تمرین می‌کنید که پاسختان را با یک دلیل و یک مثال شخصی کامل کنید.",
    exercise: {
      instruction: "در دو یا سه جمله جواب بدهید. برای انتخابتان یک دلیل و یک مثال بیاورید.",
      prompt: "Do you prefer studying alone or with other people?",
      answer: "I prefer studying with a friend because we can give each other feedback. Last week, for example, we recorded a mock interview and compared our answers.",
      explanation: "جملهٔ اول پاسخ مستقیم و دلیل را بیان می‌کند. جملهٔ دوم نشان می‌دهد این روش در عمل چطور به شما کمک کرده است.",
    },
  },
  {
    slug: "grammar", title: "گرامر پایه", summary: "ساخت جمله‌های مثبت، منفی و پرسشی در زمان حال ساده",
    topic: "گرامر", level: "A1", sessions: 10, icon: BookOpen, image: grammar,
    description: "با حال ساده دربارهٔ عادت‌های روزانه حرف می‌زنید و یاد می‌گیرید شکل فعل در جملهٔ مثبت و منفی چه تفاوتی دارد.",
    exercise: {
      instruction: "جملهٔ زیر را منفی کنید.",
      prompt: "She plays tennis on Fridays.",
      answer: "She doesn’t play tennis on Fridays.",
      explanation: "در سوم شخص مفرد، فعل کمکی «doesn’t» نشانهٔ شخص را می‌گیرد. بنابراین فعل اصلی به شکل سادهٔ «play» می‌آید.",
    },
  },
  {
    slug: "advanced-grammar", title: "گرامر پیشرفته", summary: "شرطی‌های ترکیبی و بیان تأثیر گذشته بر زمان حال",
    topic: "گرامر", level: "C1", sessions: 12, icon: BookOpen, image: grammar,
    description: "وقتی می‌خواهید نتیجهٔ امروزی یک تصمیم متفاوت در گذشته را تصور کنید، می‌توانید دو زمان را در یک جملهٔ شرطی ترکیب کنید.",
    exercise: {
      instruction: "دو جمله را با «If» به یک جملهٔ شرطی ترکیبی تبدیل کنید.",
      prompt: "I turned down the job in London. I don’t live there now.",
      answer: "If I had accepted the job in London, I would be living there now.",
      explanation: "در بخش شرط از گذشتهٔ کامل برای تصمیم فرضی استفاده کرده‌ایم. بخش دوم با «would be living» موقعیت فرضی امروز را نشان می‌دهد.",
    },
  },
];
