"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { getStorage, removeFiles } from "@/services/storage";
import { checkUpload, UPLOAD_KINDS } from "./rules";

const target = z.object({ kind: z.enum(["video", "cover"]), id: z.string().min(1).max(40) });
export type UploadTarget = z.infer<typeof target>;

/** The server chooses every key; the browser only proves which target a key belongs to. */
const prefix = ({ kind, id }: UploadTarget) => `${kind}s/${id}/`;

async function targetExists({ kind, id }: UploadTarget) {
  const db = getDb();
  return Boolean(kind === "video" ? await db.lesson.findUnique({ where: { id } }) : await db.course.findUnique({ where: { id } }));
}

export async function startUpload(input: UploadTarget, type: string, size: number) {
  await requireRole("ADMIN");
  const to = target.parse(input);
  const checked = checkUpload(to.kind, type, size);
  if (!checked || !(await targetExists(to))) return null;
  const key = `${prefix(to)}${randomUUID()}.${checked.extension}`;
  return { key, ...(await getStorage().startUpload(key, type, checked.partCount)) };
}

const finished = z.object({
  key: z.string().max(200),
  uploadId: z.string(),
  parts: z.array(z.object({ partNumber: z.number().int().positive(), etag: z.string() })).min(1).max(1000),
});

export async function finishUpload(input: UploadTarget, result: z.infer<typeof finished>): Promise<boolean> {
  await requireRole("ADMIN");
  const to = target.parse(input);
  const { key, uploadId, parts } = finished.parse(result);
  if (!key.startsWith(prefix(to))) return false;

  const { size } = await getStorage().completeUpload(key, uploadId, parts);
  if (size > UPLOAD_KINDS[to.kind].maxBytes) {
    await removeFiles([key]);
    return false;
  }
  const db = getDb();
  if (to.kind === "video") {
    const old = await db.lesson.findUniqueOrThrow({ where: { id: to.id } });
    await db.lesson.update({ where: { id: to.id }, data: { videoKey: key } });
    await removeFiles([old.videoKey]);
  } else {
    const old = await db.course.findUniqueOrThrow({ where: { id: to.id } });
    await db.course.update({ where: { id: to.id }, data: { coverKey: key } });
    await removeFiles([old.coverKey]);
  }
  revalidatePath("/admin/courses", "layout");
  return true;
}

export async function cancelUpload(input: UploadTarget, key: string, uploadId: string) {
  await requireRole("ADMIN");
  const to = target.parse(input);
  if (key.startsWith(prefix(to))) await getStorage().abortUpload(key, uploadId);
}
