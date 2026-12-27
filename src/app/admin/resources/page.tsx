import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/action-form";
import { Field, StatusField } from "@/components/admin/field";
import { requireRole } from "@/features/auth/session";
import { deleteResource, saveResource } from "@/features/content/admin-actions";
import { STATUS_LABELS } from "@/features/courses/labels";
import { FileUpload } from "@/features/courses/file-upload";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "مدیریت منابع" };

export default async function AdminResourcesPage() {
  await requireRole("ADMIN");
  const resources = await getDb().resource.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <h1 className="text-2xl font-extrabold">منابع رایگان</h1>
      {resources.map((resource) => (
        <details key={resource.id} className="card p-5">
          <summary className="cursor-pointer font-bold">
            {resource.title} <span className="text-sm font-normal text-muted">{STATUS_LABELS[resource.status]} · {resource.fileKey ? "فایل دارد" : "بدون فایل"}</span>
          </summary>
          <div className="mt-4 space-y-4">
            <ActionForm action={saveResource} submit="ذخیره" className="space-y-3">
              <input type="hidden" name="id" value={resource.id} />
              <Field name="title" label="عنوان" value={resource.title} max={120} required />
              <Field name="description" label="توضیح" value={resource.description} max={300} rows={2} />
              <StatusField value={resource.status} />
            </ActionForm>
            <FileUpload kind="resource" id={resource.id} label="آپلود فایل (PDF، Word، ZIP، MP3)" />
            {resource.fileKey && <a href={`/media/resources/${resource.id}`} className="btn btn-secondary text-sm">دانلود آزمایشی</a>}
            <form action={deleteResource}>
              <input type="hidden" name="id" value={resource.id} />
              <button className="min-h-11 text-sm text-accent underline">حذف منبع و فایلش</button>
            </form>
          </div>
        </details>
      ))}
      <h2 className="section-title">منبع تازه</h2>
      <ActionForm action={saveResource} submit="ساخت منبع">
        <Field name="title" label="عنوان" max={120} required />
        <Field name="description" label="توضیح" max={300} rows={2} />
        <StatusField value="PUBLISHED" />
        <p className="text-xs text-muted">منبع تا وقتی فایل نداشته باشد در سایت دیده نمی‌شود.</p>
      </ActionForm>
    </div>
  );
}
