import type { Metadata } from "next";
import Link from "next/link";
import { toEnglishDigits } from "@/features/auth/phone";
import { requireRole } from "@/features/auth/session";
import { ROLE_LABELS } from "@/features/content/roles";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "کاربران" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireRole("ADMIN");
  const q = String((await searchParams).q ?? "").trim().slice(0, 60);
  const users = await getDb().user.findMany({
    where: q ? { OR: [{ phone: { contains: toEnglishDigits(q) } }, { fullName: { contains: q, mode: "insensitive" } }] } : {},
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div className="container-page max-w-3xl space-y-4 py-12">
      <h1 className="text-2xl font-extrabold">کاربران</h1>
      <form className="flex flex-wrap items-end gap-3">
        <label className="label">جست‌وجو با شماره یا نام<input className="field" name="q" defaultValue={q} /></label>
        <button className="btn btn-secondary">جست‌وجو</button>
      </form>
      {users.length === 0 && <p className="text-muted">کاربری پیدا نشد.</p>}
      <ul className="space-y-2">
        {users.map((user) => (
          <li key={user.id}>
            <Link href={`/admin/users/${user.id}`} className="card flex flex-wrap justify-between gap-2 p-4 hover:border-gold">
              <span className="font-bold"><bdi>{user.phone}</bdi> {user.fullName}</span>
              <span className="text-sm text-muted">{ROLE_LABELS[user.role]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">حداکثر ۵۰ کاربر تازه‌تر نمایش داده می‌شود.</p>
    </div>
  );
}
