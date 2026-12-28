"use client";

import { useState } from "react";
import { toPersianNumber } from "@/lib/format";
import { compressImage, IMAGE_MAX_SIDE } from "./image";
import { PART_SIZE, type UploadKind, UPLOAD_KINDS } from "./rules";
import { cancelUpload, finishUpload, startUpload } from "./upload-actions";

export function FileUpload({ kind, id, label }: { kind: Exclude<UploadKind, "submission">; id: string; label: string }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(input: HTMLInputElement) {
    const chosen = input.files?.[0];
    if (!chosen) return;
    setBusy(true);
    setStatus("در حال آماده‌سازی…");
    let started: Awaited<ReturnType<typeof startUpload>> = null;
    try {
      const file = kind === "cover" || kind === "post" || kind === "hero" ? await compressImage(chosen, IMAGE_MAX_SIDE[kind]) : chosen;
      started = await startUpload({ kind, id }, file.type, file.size);
      if (!started) {
        setStatus("نوع یا حجم فایل مجاز نیست.");
        return;
      }
      const parts = [];
      for (const [index, url] of started.urls.entries()) {
        setStatus(`در حال آپلود: ${toPersianNumber(Math.round((index / started.urls.length) * 100))}٪`);
        const response = await fetch(url, { method: "PUT", body: file.slice(index * PART_SIZE, (index + 1) * PART_SIZE) });
        const etag = response.headers.get("etag");
        if (!response.ok || !etag) throw new Error(`part ${index + 1} failed`);
        parts.push({ partNumber: index + 1, etag });
      }
      const ok = await finishUpload({ kind, id }, { key: started.key, uploadId: started.uploadId, parts });
      setStatus(ok ? "آپلود شد." : "آپلود پذیرفته نشد.");
    } catch (error) {
      console.error(error);
      if (started) await cancelUpload({ kind, id }, started.key, started.uploadId).catch(() => {});
      setStatus("آپلود انجام نشد. تنظیمات فضای ابری و اینترنت را بررسی کنید.");
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  return (
    <div>
      <label className="btn btn-secondary cursor-pointer text-sm focus-within:outline-2 focus-within:outline-accent">
        {label}
        <input type="file" className="sr-only" disabled={busy} accept={Object.keys(UPLOAD_KINDS[kind].types).join(",")} onChange={(e) => upload(e.currentTarget)} />
      </label>
      <p role="status" className="mt-1 text-xs text-muted">{status}</p>
    </div>
  );
}
