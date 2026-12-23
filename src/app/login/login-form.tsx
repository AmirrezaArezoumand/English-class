"use client";

import { useActionState, useState } from "react";
import { type LoginState, requestCode, verifyCode } from "@/features/auth/actions";

const input = "mt-2 block min-h-12 w-full rounded-2xl border border-line bg-bg px-4 text-center text-lg tracking-wider";

export function LoginForm() {
  const [editing, setEditing] = useState(false);
  const [sent, send, sending] = useActionState(requestCode, { step: "phone" } satisfies LoginState);
  const [checked, check, checking] = useActionState(verifyCode, { step: "code" } satisfies LoginState);

  if (sent.step === "phone" || !sent.phone || editing) {
    return (
      <form action={(data) => { setEditing(false); send(data); }} className="space-y-4">
        <label className="block text-sm font-bold">
          شماره موبایل
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required dir="ltr" defaultValue={sent.phone} className={input} />
        </label>
        {sent.error && !editing && <p role="alert" className="text-sm leading-7 text-accent">{sent.error}</p>}
        <button className="btn btn-primary w-full" disabled={sending}>{sending ? "در حال ارسال…" : "دریافت کد"}</button>
      </form>
    );
  }

  const error = (checked.phone === sent.phone && checked.error) || sent.error;
  return (
    <div className="space-y-3">
      <form action={check} className="space-y-4">
        <input type="hidden" name="phone" value={sent.phone} />
        <label className="block text-sm font-bold">
          کد ۵ رقمی ارسال‌شده به <bdi>{sent.phone}</bdi>
          <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={5} required autoFocus dir="ltr" className={input} />
        </label>
        {error && <p role="alert" className="text-sm leading-7 text-accent">{error}</p>}
        <button className="btn btn-primary w-full" disabled={checking}>{checking ? "در حال بررسی…" : "ورود"}</button>
      </form>
      <div className="flex justify-between text-sm">
        <form action={send}>
          <input type="hidden" name="phone" value={sent.phone} />
          <button className="min-h-11 underline" disabled={sending}>ارسال دوباره‌ی کد</button>
        </form>
        <button type="button" className="min-h-11 underline" onClick={() => setEditing(true)}>تغییر شماره</button>
      </div>
    </div>
  );
}
