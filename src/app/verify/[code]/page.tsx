import type { Metadata } from "next";
import Link from "next/link";
import { ShowcaseNotice } from "@/components/showcase-notice";
import { site } from "@/config/site";
import { readCertificateCode } from "@/features/learning/rules";
import { getDb } from "@/lib/db";
import { formatDay } from "@/lib/jalali";
import { isShowcase } from "@/lib/showcase";

// The page shows a person's name, so search engines are asked to skip it.
export const metadata: Metadata = { title: "اعتبارسنجی گواهی", robots: { index: false, follow: false } };

export default async function VerifyResultPage({ params }: { params: Promise<{ code: string }> }) {
  if (isShowcase) return <ShowcaseNotice title="اعتبارسنجی گواهی" feature="بررسی کد گواهی" />;
  const code = readCertificateCode(decodeURIComponent((await params).code));
  const certificate = code ? await getDb().certificate.findUnique({ where: { code } }) : null;
  return (
    <div className="container-page max-w-xl space-y-6 py-12">
      {certificate ? (
        <div className="card space-y-3 p-6">
          <h1 className="text-2xl font-extrabold text-accent">این گواهی معتبر است</h1>
          <p>{site.name} تأیید می‌کند <strong>{certificate.fullName}</strong> دوره‌ی <strong>{certificate.courseTitle}</strong> را گذرانده است.</p>
          <p className="text-sm text-muted">تاریخ صدور: {formatDay(certificate.issuedAt)}</p>
          <p className="text-sm text-muted">کد: <bdi dir="ltr">{certificate.code}</bdi></p>
        </div>
      ) : (
        <div className="card space-y-3 p-6">
          <h1 className="text-2xl font-extrabold">گواهی‌ای با این کد پیدا نشد</h1>
          <p className="text-muted">کد را دوباره از روی گواهی وارد کنید.</p>
          <Link href="/verify" className="btn btn-secondary">جست‌وجوی دوباره</Link>
        </div>
      )}
    </div>
  );
}
