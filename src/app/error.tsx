"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl font-extrabold">مشکلی پیش آمد</h1>
      <p className="mt-3 text-muted">این صفحه بارگذاری نشد. دوباره تلاش کنید.</p>
      {error.digest && <p className="mt-2 text-xs text-muted" dir="ltr">{error.digest}</p>}
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">تلاش دوباره</button>
        <Link href="/" className="btn btn-secondary">برگشت به خانه</Link>
      </div>
    </div>
  );
}
