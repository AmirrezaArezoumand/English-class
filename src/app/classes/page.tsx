import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/features/auth/session";
import { priceLabel } from "@/features/courses/labels";
import { joinFreeClass } from "@/features/live/actions";
import { takenSeats } from "@/features/live/seats";
import { getDb } from "@/lib/db";
import { toPersianNumber } from "@/lib/format";
import { formatDay, formatTime } from "@/lib/jalali";
import { isShowcase } from "@/lib/showcase";
import { showcaseLessons } from "@/lib/showcase-lessons";

export const metadata: Metadata = { title: "برنامه‌ی کلاس‌ها" };

export default async function ClassesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (isShowcase) {
    return (
      <div className="container-page max-w-3xl space-y-5 py-12">
        <h1 className="section-title">برنامهٔ کلاس‌ها</h1>
        <p className="text-muted">این برنامه نمونه است. ثبت‌نام کلاس در نسخهٔ نمایشی فعال نیست.</p>
        {showcaseLessons.map(({ slug, title, time }) => (
          <section key={slug} className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm text-accent">{time} به وقت تهران</p>
              <h2 className="mt-2 font-extrabold">{title}</h2>
            </div>
            <Link href={`/blog/${slug}`} className="btn btn-primary">مطالعه درس</Link>
          </section>
        ))}
      </div>
    );
  }
  const { error } = await searchParams;
  const user = await getCurrentUser();
  const now = new Date();
  const classes = await getDb().liveClass.findMany({
    where: { status: "PUBLISHED", startsAt: { gt: now } },
    orderBy: { startsAt: "asc" },
    include: { registrations: { where: { userId: user?.id ?? "" } } },
  });
  const seats = await Promise.all(classes.map((c) => takenSeats(getDb(), c.id, now, user?.id)));

  const days = new Map<string, { live: (typeof classes)[number]; taken: number }[]>();
  classes.forEach((live, i) => {
    const day = formatDay(live.startsAt);
    days.set(day, [...(days.get(day) ?? []), { live, taken: seats[i] }]);
  });

  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">برنامه‌ی کلاس‌ها</h1>
      <p className="text-muted">ساعت‌ها به وقت تهران است.</p>
      {error && <p role="alert" className="font-bold text-accent">{error === "full" ? "ظرفیت کلاس پر شده است." : "ثبت‌نام این کلاس ممکن نیست."}</p>}
      {classes.length === 0 && <p className="card p-6 text-muted">هنوز کلاسی برای روزهای آینده ثبت نشده است.</p>}

      {[...days].map(([day, items]) => (
        <section key={day} className="space-y-3">
          <h2 className="section-title">{day}</h2>
          <ul className="space-y-3">
            {items.map(({ live, taken }) => {
              const state = live.registrations[0]?.state;
              const joined = state === "CONFIRMED" || state === "REVIEW";
              const left = Math.max(live.capacity - taken, 0);
              return (
                <li key={live.id} className="card flex flex-wrap items-center gap-4 p-5">
                  <span className="text-xl font-black text-accent">{formatTime(live.startsAt)}</span>
                  <div className="min-w-48 flex-1">
                    <h3 className="font-extrabold">{live.title}</h3>
                    {live.description && <p className="text-sm leading-7 text-muted">{live.description}</p>}
                    <p className="text-sm text-muted">
                      {toPersianNumber(live.durationMin)} دقیقه · {left === 0 ? "تکمیل ظرفیت" : `${toPersianNumber(left)} جای خالی`} · {priceLabel(live.priceRial)}
                    </p>
                  </div>
                  {joined ? (
                    <Link href="/panel" className="btn btn-secondary">ثبت‌نام کرده‌اید</Link>
                  ) : left === 0 ? null : live.priceRial > 0n ? (
                    <Link href={`/checkout/class/${live.id}`} className="btn btn-primary">ثبت‌نام</Link>
                  ) : (
                    <form action={joinFreeClass}>
                      <input type="hidden" name="classId" value={live.id} />
                      <button className="btn btn-primary">ثبت‌نام رایگان</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
