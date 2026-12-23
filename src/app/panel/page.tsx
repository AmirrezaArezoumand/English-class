import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";
import { requireUser } from "@/features/auth/session";

export const metadata: Metadata = { title: "پنل من" };

export default async function PanelPage() {
  const user = await requireUser();
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">پنل من</h1>
      <p className="text-muted">وارد شده با شماره <bdi>{user.phone}</bdi></p>
      <p className="text-muted">دوره‌ها و کلاس‌های شما در فازهای بعدی اینجا نمایش داده می‌شوند.</p>
      <div className="flex flex-wrap gap-3">
        {user.role === "ADMIN" && <Link href="/admin" className="btn btn-primary">پنل ادمین</Link>}
        <LogoutButton />
      </div>
    </div>
  );
}
