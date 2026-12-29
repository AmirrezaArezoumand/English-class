"use client";

import Link from "next/link";
import { useState } from "react";
import { toPersianNumber } from "@/lib/format";

const questions = [
  { prompt: "My sister ___ a teacher.", options: ["is", "am", "are"], answer: "is" },
  { prompt: "He usually ___ to work.", options: ["walk", "walking", "walks"], answer: "walks" },
  { prompt: "We ___ lunch when the phone rang.", options: ["have", "were having", "are having"], answer: "were having" },
  { prompt: "If I had known, I ___ you.", options: ["would have called", "will call", "am calling"], answer: "would have called" },
];

export function ShowcaseQuiz() {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const complete = questions.every((_, index) => answers[index]);
  const score = questions.filter(({ answer }, index) => answers[index] === answer).length;
  return (
    <div className="container-page max-w-2xl space-y-5 py-12">
      <h1 className="section-title">تمرین تعیین سطح</h1>
      <p className="leading-8 text-muted">
        در نسخهٔ نمایشی می‌توانید این چهار سؤال گرامر را تمرین کنید. نتیجه فقط روی همین صفحه نمایش داده می‌شود و رزرو مصاحبه فعال نیست.
      </p>
      {questions.map(({ prompt, options, answer }, index) => (
        <fieldset key={prompt} dir="ltr" className="card px-5 pb-4 pt-2">
          <legend className="rounded-xl bg-surface px-2 py-1 font-bold">{prompt}</legend>
          <div className="flex flex-wrap gap-x-6">
            {options.map((option) => (
              <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="radio" name={String(index)} checked={answers[index] === option}
                  onChange={() => setAnswers({ ...answers, [index]: option })} />
                {option}
              </label>
            ))}
          </div>
          {complete && answers[index] !== answer && <p dir="rtl" className="text-accent">پاسخ درست <bdi>{answer}</bdi> است.</p>}
        </fieldset>
      ))}
      <div aria-live="polite">
        {complete && (
          <div className="space-y-4">
            <p className="font-bold">{toPersianNumber(score)} پاسخ درست از ۴ سؤال</p>
            <div className="flex flex-wrap gap-3">
              <Link href={score < 2 ? "/courses?level=A1" : "/courses?q=گرامر"} className="btn btn-primary">
                {score < 2 ? "دوره‌های مبتدی" : "دوره‌های گرامر"}
              </Link>
              <button type="button" className="btn btn-secondary" onClick={() => setAnswers({})}>تمرین دوباره</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
