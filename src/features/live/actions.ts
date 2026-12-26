"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { registerFree } from "./register";

export async function joinFreeClass(form: FormData) {
  const user = await requireUser();
  const result = await registerFree(getDb(), user.id, String(form.get("classId") ?? ""));
  redirect(result === "ok" ? "/panel?joined=1" : `/classes?error=${result}`);
}
