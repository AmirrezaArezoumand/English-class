import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "اعتبارسنجی گواهی" };

async function open(form: FormData) {
  "use server";
  redirect(`/verify/${encodeURIComponent(String(form.get("code") ?? "").trim().slice(0, 30) || "-")}`);
}

export default function VerifyPage() {
  return (
    <div className="container-page max-w-xl space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">اعتبارسنجی گواهی</h1>
      <form action={open} className="card space-y-3 p-6">
        <label className="label">کد روی گواهی<input className="field" name="code" dir="ltr" required maxLength={30} autoCapitalize="characters" /></label>
        <button className="btn btn-primary">بررسی</button>
      </form>
    </div>
  );
}
