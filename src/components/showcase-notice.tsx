import Link from "next/link";

export function ShowcaseNotice({ title, feature }: { title: string; feature: string }) {
  return (
    <div className="container-page max-w-xl py-12">
      <div className="card space-y-5 p-6">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <p className="leading-8 text-muted">{feature} در نسخهٔ نمایشی فعال نیست.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/courses" className="btn btn-primary">مشاهده دوره‌ها</Link>
          <Link href="/resources" className="btn btn-secondary">تمرین رایگان</Link>
        </div>
      </div>
    </div>
  );
}
