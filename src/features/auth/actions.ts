"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { getSmsProvider } from "@/services/sms";
import { consumeOtp, issueOtp } from "./otp";
import { normalizePhone, toEnglishDigits } from "./phone";
import { createSession, destroySession } from "./session";

export type LoginState = { step: "phone" | "code"; phone?: string; error?: string };

const codeSchema = z.string().transform(toEnglishDigits).pipe(z.string().regex(/^\d{5}$/));

/** The last X-Forwarded-For entry is the one added by our own reverse proxy. */
async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}

export async function requestCode(_: LoginState, form: FormData): Promise<LoginState> {
  const phone = normalizePhone(String(form.get("phone") ?? ""));
  if (!phone) return { step: "phone", error: "شماره موبایل را درست وارد کنید؛ مثل ۰۹۱۲۱۲۳۴۵۶۷." };

  try {
    const deps = { db: getDb(), secret: getEnv().AUTH_SECRET };
    const issued = await issueOtp(deps, phone, await clientIp());
    if (!issued.ok) {
      return issued.reason === "cooldown"
        ? { step: "code", phone, error: "کد قبلی تازه ارسال شده است. برای کد جدید یک دقیقه صبر کنید." }
        : { step: "phone", error: "تعداد درخواست‌ها زیاد شده است. یک ساعت دیگر تلاش کنید." };
    }
    try {
      await getSmsProvider().sendOtp(phone, issued.code);
    } catch (error) {
      await deps.db.otpCode.update({ where: { id: issued.id }, data: { expiresAt: new Date() } });
      throw error;
    }
    return { step: "code", phone };
  } catch (error) {
    console.error("requestCode failed", error);
    return { step: "phone", error: "ارسال کد انجام نشد. کمی بعد دوباره تلاش کنید." };
  }
}

export async function verifyCode(state: LoginState, form: FormData): Promise<LoginState> {
  const phone = normalizePhone(String(form.get("phone") ?? ""));
  if (!phone) return { step: "phone" };
  const code = codeSchema.safeParse(form.get("code"));
  const db = getDb();
  if (!code.success || !(await consumeOtp({ db, secret: getEnv().AUTH_SECRET }, phone, code.data))) {
    return { step: "code", phone, error: "کد نادرست است یا اعتبارش تمام شده. در صورت نیاز کد جدید بگیرید." };
  }
  const user = await db.user.upsert({ where: { phone }, update: {}, create: { phone } });
  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/panel");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
