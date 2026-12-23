import { ChevronDown } from "lucide-react";

const questions = [
  { q: "از چه سطحی می‌توانم شروع کنم؟", a: "از هر سطحی. دوره‌ها از مبتدی تا پیشرفته‌اند و تعیین سطح کمک می‌کند نقطه‌ی شروعت مشخص شود." },
  { q: "کلاس‌ها آنلاین‌اند یا حضوری؟", a: "هر دو شیوه ارائه می‌شود." },
  { q: "تعیین سطح هزینه دارد؟", a: "نه، تعیین سطح رایگان است." },
  { q: "برای ثبت‌نام چه چیزی لازم است؟", a: "فقط شماره موبایل؛ کد ورود برایت ارسال می‌شود." },
];

export function Faq() {
  return (
    <section aria-labelledby="faq" className="container-page mt-20">
      <h2 id="faq" className="section-title">پرسش‌های پرتکرار</h2>
      <div className="mt-6 grid items-start gap-3 lg:grid-cols-2">
        {questions.map(({ q, a }) => (
          <details key={q} className="card group px-5 py-1">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-bold">
              {q}
              <ChevronDown aria-hidden className="size-5 shrink-0 text-accent transition-transform group-open:rotate-180" />
            </summary>
            <p className="pb-4 text-sm leading-7 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
