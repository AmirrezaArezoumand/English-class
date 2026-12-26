import type { Metadata } from "next";
import { requireRole } from "@/features/auth/session";
import { reviewSubmission } from "@/features/learning/admin-actions";
import { getDb } from "@/lib/db";
import { formatWhen } from "@/lib/jalali";
import { getStorage } from "@/services/storage";

export const metadata: Metadata = { title: "تصحیح تکالیف" };

export default async function SubmissionsPage() {
  await requireRole("ADMIN");
  // Oldest first, so nobody waits forever.
  const waiting = await getDb().submission.findMany({
    where: { state: "SUBMITTED" },
    orderBy: { createdAt: "asc" },
    take: 30,
    include: { user: true, assignment: { include: { lesson: { include: { chapter: { include: { course: true } } } } } } },
  });
  const rows = await Promise.all(
    waiting.map(async (row) => ({
      ...row,
      // Students upload these files, so they are always downloaded, never opened inside the browser.
      file: row.fileKey
        ? await getStorage().signedUrl(row.fileKey, 3600, `submission-${row.id}.${row.fileKey.split(".").pop()}`)
        : null,
    })),
  );

  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">تکالیف در انتظار تصحیح</h1>
      {rows.length === 0 && <p className="text-muted">تکلیف تصحیح‌نشده‌ای ندارید.</p>}
      {rows.map((row) => (
        <article key={row.id} className="card space-y-3 p-5">
          <p className="font-bold">{row.user.fullName ?? <bdi>{row.user.phone}</bdi>}</p>
          <p className="text-sm text-muted">
            {row.assignment.lesson.chapter.course.title} · {row.assignment.lesson.title} · {formatWhen(row.createdAt)}
          </p>
          <p className="whitespace-pre-line text-sm leading-7 text-muted" dir="auto">{row.assignment.prompt}</p>
          {row.text && <p className="whitespace-pre-line rounded-2xl border border-line p-4 leading-8" dir="auto">{row.text}</p>}
          {row.file && <a href={row.file} className="btn btn-secondary text-sm">دریافت فایل پیوست</a>}
          <form action={reviewSubmission} className="space-y-3">
            <input type="hidden" name="submissionId" value={row.id} />
            <label className="label">بازخورد<textarea className="field py-3" name="feedback" rows={3} maxLength={2000} dir="auto" /></label>
            <div className="flex flex-wrap gap-3">
              <button className="btn btn-primary" name="state" value="GRADED">تأیید و تصحیح شد</button>
              <button className="btn btn-secondary" name="state" value="RETURNED">برگشت برای اصلاح</button>
            </div>
          </form>
        </article>
      ))}
    </div>
  );
}
