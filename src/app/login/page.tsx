import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "ورود و ثبت‌نام" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/panel");
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-sm rounded-3xl border border-line bg-surface p-6">
        <h1 className="mb-6 text-2xl font-extrabold">ورود و ثبت‌نام</h1>
        <LoginForm />
      </div>
    </div>
  );
}
