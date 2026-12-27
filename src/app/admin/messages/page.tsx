import type { Metadata } from "next";
import { requireRole } from "@/features/auth/session";
import { deleteMessage, toggleMessage } from "@/features/content/admin-actions";
import { getDb } from "@/lib/db";
import { formatWhen } from "@/lib/jalali";

export const metadata: Metadata = { title: "پیام‌ها" };

export default async function MessagesPage() {
  await requireRole("ADMIN");
  const messages = await getDb().contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 100 });
  return (
    <div className="container-page max-w-3xl space-y-4 py-12">
      <h1 className="text-2xl font-extrabold">پیام‌ها</h1>
      {messages.length === 0 && <p className="text-muted">پیامی نرسیده است.</p>}
      {messages.map((message) => (
        <article key={message.id} className={`card space-y-2 p-5 ${message.handled ? "opacity-70" : ""}`}>
          <p className="font-bold">{message.name} · <a href={`tel:${message.phone}`} className="underline"><bdi>{message.phone}</bdi></a></p>
          <p className="text-xs text-muted">{formatWhen(message.createdAt)}{message.handled && " · پیگیری شده"}</p>
          <p className="whitespace-pre-line leading-8" dir="auto">{message.message}</p>
          <div className="flex flex-wrap gap-4">
            <form action={toggleMessage}>
              <input type="hidden" name="id" value={message.id} />
              <input type="hidden" name="handled" value={String(!message.handled)} />
              <button className="btn btn-secondary text-sm">{message.handled ? "برگشت به پیگیری‌نشده" : "پیگیری شد"}</button>
            </form>
            <details className="text-sm">
              <summary className="min-h-11 cursor-pointer content-center">حذف</summary>
              <form action={deleteMessage}>
                <input type="hidden" name="id" value={message.id} />
                <button className="min-h-11 text-accent underline">بله، حذف شود</button>
              </form>
            </details>
          </div>
        </article>
      ))}
    </div>
  );
}
