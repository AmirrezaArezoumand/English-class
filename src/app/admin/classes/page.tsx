import type { Metadata } from "next";
import { requireRole } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { toPersianNumber } from "@/lib/format";
import { formatWhen, toTehranFields } from "@/lib/jalali";
import { ClassForm } from "./class-form";

export const metadata: Metadata = { title: "مدیریت کلاس‌ها" };

export default async function AdminClassesPage() {
  await requireRole("ADMIN");
  const classes = await getDb().liveClass.findMany({
    orderBy: { startsAt: "desc" },
    take: 100,
    include: { registrations: { where: { state: { in: ["CONFIRMED", "REVIEW"] } }, include: { user: true } } },
  });
  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">کلاس‌های زنده</h1>
      <div className="card p-5"><ClassForm /></div>
      {classes.map((live) => (
        <details key={live.id} className="card p-5">
          <summary className="cursor-pointer font-bold">
            {live.title} <span className="text-sm font-normal text-muted">{formatWhen(live.startsAt)} · {toPersianNumber(live.registrations.length)} از {toPersianNumber(live.capacity)} نفر</span>
          </summary>
          <div className="mt-4 space-y-4">
            <ClassForm
              values={{
                id: live.id, title: live.title, description: live.description, ...toTehranFields(live.startsAt),
                duration: String(live.durationMin), capacity: String(live.capacity), price: String(live.priceRial / 10n),
                meetingUrl: live.meetingUrl ?? "", status: live.status,
              }}
            />
            <ul className="text-sm">
              {live.registrations.map((r) => (
                <li key={r.id}>
                  <bdi>{r.user.phone}</bdi>
                  {r.state === "REVIEW" && <span className="ms-2 font-bold text-accent">پرداخت بدون ظرفیت</span>}
                </li>
              ))}
            </ul>
          </div>
        </details>
      ))}
    </div>
  );
}
