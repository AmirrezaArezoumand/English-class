"use client";

import { startTransition, useActionState } from "react";
import { submitQuiz, type QuizResult } from "./actions";

type Props = { lessonId: string; questions: { id: string; text: string; options: string[] }[] };

/** Receives questions and options only; the right answers stay on the server. */
export function QuizForm({ lessonId, questions }: Props) {
  const [result, action, pending] = useActionState<QuizResult, FormData>(submitQuiz, { message: "" });
  return (
    // Submitting through onSubmit keeps the chosen answers on screen.
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="count" value={questions.length} />
      {questions.map((question, i) => (
        <fieldset key={question.id} className="space-y-1">
          <legend className="font-bold" dir="auto">{question.text}</legend>
          {question.options.map((option, j) => (
            <label key={j} className="flex min-h-11 items-center gap-3">
              <input type="radio" name={`q${i}`} value={j} required />
              <span dir="auto">{option}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <button className="btn btn-primary" disabled={pending}>ثبت پاسخ‌ها</button>
      <p role="status" className={result.passed ? "font-bold text-accent" : "font-bold"}>{result.message}</p>
    </form>
  );
}
