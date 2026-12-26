"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { bookSlot, cancelBooking, submitWriting, WRITING_MAX, WRITING_MIN } from "./booking";
import { toPersianNumber } from "@/lib/format";

export async function sendWriting(_: string, form: FormData): Promise<string> {
  const user = await requireUser();
  const result = await submitWriting(getDb(), user.id, String(form.get("text") ?? ""));
  if (result === "length") return `متن باید بین ${toPersianNumber(WRITING_MIN)} تا ${toPersianNumber(WRITING_MAX)} نویسه باشد.`;
  redirect("/placement");
}

export async function book(form: FormData) {
  const user = await requireUser();
  const result = await bookSlot(getDb(), user.id, String(form.get("slotId") ?? ""));
  redirect(result === "ok" ? "/placement" : "/placement?error=taken");
}

export async function cancel() {
  const user = await requireUser();
  await cancelBooking(getDb(), user.id);
  redirect("/placement");
}
