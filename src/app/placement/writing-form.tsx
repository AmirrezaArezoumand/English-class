"use client";

import { useActionState, useState } from "react";
import { sendWriting } from "@/features/placement/actions";

export function WritingForm({ max }: { max: number }) {
  const [message, action, pending] = useActionState(sendWriting, "");
  // Controlled, so the text survives when the form is sent and rejected.
  const [text, setText] = useState("");
  return (
    <form action={action} className="card space-y-3 p-5">
      <label className="label">
        درباره‌ی خودتان و هدفتان از یادگیری زبان به انگلیسی بنویسید.
        <textarea className="field min-h-48 py-3 leading-8" name="text" dir="ltr" maxLength={max} required value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      {message && <p role="alert" className="text-sm font-bold text-accent">{message}</p>}
      <button className="btn btn-primary" disabled={pending}>ارسال متن</button>
    </form>
  );
}
