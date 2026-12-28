import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl font-extrabold">صفحه پیدا نشد</h1>
      <p className="mt-3 text-muted">نشانی را بررسی کنید یا از خانه شروع کنید.</p>
      <Link href="/" className="btn btn-primary mt-8">برگشت به خانه</Link>
    </div>
  );
}
