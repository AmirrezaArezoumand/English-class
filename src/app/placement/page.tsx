import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/features/auth/session";
import { book, cancel } from "@/features/placement/actions";
import { WRITING_MAX } from "@/features/placement/booking";
import { PlacementResult } from "@/features/placement/result";
import { getDb } from "@/lib/db";
import { formatWhen } from "@/lib/jalali";
import { isShowcase } from "@/lib/showcase";
import { ShowcaseQuiz } from "./showcase-quiz";
import { WritingForm } from "./writing-form";

export const metadata: Metadata = { title: "تعیین سطح" };

export default async function PlacementPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (isShowcase) return <ShowcaseQuiz />;
  const { error } = await searchParams;
  const user = await getCurrentUser();
  const request = user
    ? await getDb().placementRequest.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { slot: true } })
    : null;
  const now = new Date();
  const slots =
    request?.state === "SUBMITTED"
      ? await getDb().interviewSlot.findMany({ where: { startsAt: { gt: now }, request: null }, orderBy: { startsAt: "asc" }, take: 40 })
      : [];

  return (
    <div className="container-page max-w-2xl space-y-5 py-12">
      <h1 className="text-2xl font-extrabold">تعیین سطح رایگان</h1>
      <p className="leading-8 text-muted">
        ابتدا یک متن کوتاه انگلیسی می‌نویسید، سپس وقت مصاحبه‌ی زنده رزرو می‌کنید. بعد از مصاحبه، سطح و دوره‌ی پیشنهادی را در همین صفحه می‌بینید.
      </p>
      {error === "taken" && <p role="alert" className="font-bold text-accent">این زمان دیگر خالی نیست. زمان دیگری انتخاب کنید.</p>}

      {!user && <Link href="/login" className="btn btn-primary">برای شروع وارد شوید</Link>}

      {request?.state === "COMPLETED" && (
        <>
          <PlacementResult request={request} />
          <h2 className="section-title">تعیین سطح دوباره</h2>
        </>
      )}
      {user && (!request || request.state === "COMPLETED") && <WritingForm max={WRITING_MAX} />}

      {request?.state === "SUBMITTED" && (
        <div className="card space-y-4 p-5">
          <p className="font-bold">متن شما ثبت شد. حالا وقت مصاحبه را انتخاب کنید.</p>
          {slots.length === 0 && <p className="text-muted">فعلاً وقت خالی نیست. به‌زودی دوباره سر بزنید.</p>}
          <ul className="space-y-2">
            {slots.map((slot) => (
              <li key={slot.id}>
                <form action={book} className="flex flex-wrap items-center justify-between gap-3">
                  <input type="hidden" name="slotId" value={slot.id} />
                  <span>{formatWhen(slot.startsAt)}</span>
                  <button className="btn btn-secondary">رزرو</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}

      {request?.state === "BOOKED" && request.slot && (
        <div className="card space-y-4 p-5">
          <p className="font-bold">مصاحبه: {formatWhen(request.slot.startsAt)} (وقت تهران)</p>
          {request.slot.meetingUrl ? (
            <a href={request.slot.meetingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">ورود به جلسه</a>
          ) : (
            <p className="text-muted">لینک جلسه پیش از زمان مصاحبه همین‌جا قرار می‌گیرد.</p>
          )}
          {request.slot.startsAt > now ? (
            <form action={cancel}><button className="text-sm text-muted underline">لغو و انتخاب زمان دیگر</button></form>
          ) : (
            <p className="text-sm text-muted">منتظر ثبت نتیجه باشید.</p>
          )}
        </div>
      )}
    </div>
  );
}
