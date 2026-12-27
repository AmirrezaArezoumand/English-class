"use client";

import { useActionState } from "react";
import { addQuestion, saveAssignment, savePassScore } from "@/features/learning/admin-actions";

export function PassScoreForm({ lessonId, passScore }: { lessonId: string; passScore: number }) {
  const [message, action, pending] = useActionState(savePassScore, "");
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="lessonId" value={lessonId} />
      <label className="label">نمره‌ی قبولی (از ۱۰۰)<input className="field" name="passScore" inputMode="numeric" defaultValue={passScore} required /></label>
      <button className="btn btn-secondary" disabled={pending}>ذخیره</button>
      <p role="status" className="w-full text-sm text-muted">{message}</p>
    </form>
  );
}

export function QuestionForm({ lessonId }: { lessonId: string }) {
  const [message, action, pending] = useActionState(addQuestion, "");
  return (
    <form action={action} className="space-y-3 border-t border-line pt-4">
      <input type="hidden" name="lessonId" value={lessonId} />
      <label className="label">متن سؤال تازه<textarea className="field py-3" name="text" rows={2} maxLength={500} required dir="auto" /></label>
      <fieldset className="space-y-2">
        <legend className="text-sm font-bold">گزینه‌ها (گزینه‌ی درست را علامت بزنید)</legend>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <input type="radio" name="correct" value={i} required aria-label={`گزینه‌ی ${i + 1} درست است`} />
            <input className="field" name={`option${i}`} maxLength={200} required={i < 2} aria-label={`گزینه‌ی ${i + 1}`} dir="auto" />
          </div>
        ))}
      </fieldset>
      <button className="btn btn-primary" disabled={pending}>افزودن سؤال</button>
      <p role="status" className="text-sm text-muted">{message}</p>
    </form>
  );
}

export function AssignmentEditor({ lessonId, prompt }: { lessonId: string; prompt: string }) {
  const [message, action, pending] = useActionState(saveAssignment, "");
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="lessonId" value={lessonId} />
      <label className="label">صورت تکلیف<textarea className="field py-3" name="prompt" rows={4} maxLength={2000} defaultValue={prompt} required dir="auto" /></label>
      <button className="btn btn-primary" disabled={pending}>ذخیره‌ی تکلیف</button>
      <p role="status" className="text-sm text-muted">{message}</p>
    </form>
  );
}
