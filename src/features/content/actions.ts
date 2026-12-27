"use server";

import { headers } from "next/headers";
import { getDb } from "@/lib/db";
import { sendMessage } from "./messages";

export type ContactState = { message: string; sent?: boolean };

export async function submitContact(_: ContactState, form: FormData): Promise<ContactState> {
  // A field people cannot see; only scripts fill it in.
  if (form.get("website")) return { message: "پیام شما ثبت شد.", sent: true };
  const ip = (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  const result = await sendMessage(getDb(), {
    name: String(form.get("name") ?? ""),
    phone: String(form.get("phone") ?? ""),
    message: String(form.get("message") ?? ""),
    ip,
  });
  if (result === "invalid") return { message: "نام، شماره موبایل درست و متن پیام (دست‌کم ۵ حرف) را بنویسید." };
  if (result === "limited") return { message: "چند پیام پشت‌سرهم فرستاده‌اید. یک ساعت دیگر دوباره امتحان کنید." };
  return { message: "پیام شما ثبت شد.", sent: true };
}
