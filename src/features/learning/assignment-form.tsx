"use client";

import { startTransition, useActionState, useState } from "react";
import { PART_SIZE, UPLOAD_KINDS } from "@/features/courses/rules";
import { cancelSubmissionUpload, finishSubmissionUpload, sendAssignment, startSubmissionUpload } from "./actions";

export function AssignmentForm({ lessonId, text, fileKey }: { lessonId: string; text: string; fileKey: string }) {
  const [message, action, pending] = useActionState(sendAssignment, "");
  const [key, setKey] = useState(fileKey);
  const [status, setStatus] = useState(fileKey ? "یک فایل پیوست شده است." : "");
  const [busy, setBusy] = useState(false);

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatus("در حال آپلود…");
    let started: Awaited<ReturnType<typeof startSubmissionUpload>> = null;
    try {
      started = await startSubmissionUpload(lessonId, file.type, file.size);
      if (!started) return setStatus("فقط PDF، Word، عکس یا صدا تا ۲۰ مگابایت پذیرفته می‌شود.");
      const parts = [];
      for (const [index, url] of started.urls.entries()) {
        const response = await fetch(url, { method: "PUT", body: file.slice(index * PART_SIZE, (index + 1) * PART_SIZE) });
        const etag = response.headers.get("etag");
        if (!response.ok || !etag) throw new Error(`part ${index + 1} failed`);
        parts.push({ partNumber: index + 1, etag });
      }
      const ok = await finishSubmissionUpload(lessonId, { key: started.key, uploadId: started.uploadId, parts });
      if (ok) setKey(started.key);
      setStatus(ok ? `${file.name} پیوست شد. برای ثبت، «ارسال تکلیف» را بزنید.` : "آپلود پذیرفته نشد.");
    } catch (error) {
      console.error(error);
      if (started) await cancelSubmissionUpload(lessonId, started.key, started.uploadId).catch(() => {});
      setStatus("آپلود انجام نشد. اینترنت خود را بررسی کنید.");
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="fileKey" value={key} />
      <label className="label">
        پاسخ متنی
        <textarea className="field py-3" name="text" rows={5} maxLength={5000} defaultValue={text} dir="auto" />
      </label>
      <label className="btn btn-secondary cursor-pointer text-sm focus-within:outline-2 focus-within:outline-accent">
        پیوست فایل
        <input
          type="file"
          className="sr-only"
          disabled={busy}
          accept={Object.keys(UPLOAD_KINDS.submission.types).join(",")}
          onChange={(e) => upload(e.currentTarget)}
        />
      </label>
      <p role="status" className="text-xs text-muted">{status}</p>
      <button className="btn btn-primary" disabled={pending || busy}>ارسال تکلیف</button>
      <p role="status" className="text-sm font-bold">{message}</p>
    </form>
  );
}
