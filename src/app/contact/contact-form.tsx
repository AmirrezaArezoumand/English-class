"use client";

import { startTransition, useActionState } from "react";
import { submitContact, type ContactState } from "@/features/content/actions";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, { message: "" });
  if (state.sent) return <p role="status" className="card p-6 font-bold text-accent">{state.message}</p>;
  return (
    // Submitting through onSubmit keeps what was typed when something is wrong.
    <form
      className="card space-y-4 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <label className="label">نام<input className="field" name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>
      <label className="label">شماره موبایل<input className="field" name="phone" type="tel" dir="ltr" required autoComplete="tel" /></label>
      <label className="label">پیام<textarea className="field py-3" name="message" rows={5} required minLength={5} maxLength={2000} /></label>
      <input name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <button className="btn btn-primary" disabled={pending}>ارسال پیام</button>
      <p role="status" className="text-sm font-bold">{state.message}</p>
    </form>
  );
}
