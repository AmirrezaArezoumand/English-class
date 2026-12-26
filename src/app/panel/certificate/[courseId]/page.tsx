import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { ProgressBar } from "@/features/learning/progress-bar";
import { courseProgress } from "@/features/learning/service";
import { getDb } from "@/lib/db";
import { toPersianNumber } from "@/lib/format";
import { formatDay } from "@/lib/jalali";
import { RequestForm } from "./request-form";

export const metadata: Metadata = { title: "گواهی دوره" };

export default async function CertificatePage({ params }: { params: Promise<{ courseId: string }> }) {
  const user = await requireUser();
  const { courseId } = await params;
  const db = getDb();
  const where = { userId_courseId: { userId: user.id, courseId } };
  const enrollment = await db.enrollment.findUnique({ where, include: { course: true } });
  if (!enrollment) notFound();
  const certificate = await db.certificate.findUnique({ where });
  const progress = certificate ? null : await courseProgress(db, user.id, courseId);

  return (
    <div className="container-page max-w-2xl space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">گواهی دوره‌ی {enrollment.course.title}</h1>
      {certificate ? (
        <div className="card space-y-3 p-6">
          <p className="text-lg font-bold">{certificate.fullName}</p>
          <p className="text-sm text-muted">صادر شده در {formatDay(certificate.issuedAt)}</p>
          <p>کد اعتبارسنجی: <bdi dir="ltr" className="font-bold text-accent">{certificate.code}</bdi></p>
          <div className="flex flex-wrap gap-3">
            <a href={`/certificates/${certificate.code}/pdf`} className="btn btn-primary">دریافت PDF</a>
            <Link href={`/verify/${certificate.code}`} className="btn btn-secondary">صفحه‌ی اعتبارسنجی</Link>
          </div>
        </div>
      ) : (
        progress && (
          <div className="card space-y-4 p-6">
            <ProgressBar value={progress.percent} label="درس‌های تمام‌شده" />
            {progress.quizzes > 0 && <p className="text-sm text-muted">آزمون‌های قبول‌شده: {toPersianNumber(progress.passed)} از {toPersianNumber(progress.quizzes)}</p>}
            {progress.complete ? (
              <RequestForm courseId={courseId} fullName={user.fullName ?? ""} />
            ) : (
              <>
                <p className="text-sm">گواهی بعد از تمام کردن همه‌ی درس‌ها و قبولی در آزمون‌ها صادر می‌شود.</p>
                {progress.nextLessonId && <Link href={`/panel/learn/${enrollment.course.slug}/${progress.nextLessonId}`} className="btn btn-primary">ادامه‌ی دوره</Link>}
              </>
            )}
          </div>
        )
      )}
    </div>
  );
}
