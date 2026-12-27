"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/features/auth/session";
import { readSetting } from "@/features/content/settings";
import { getDb } from "@/lib/db";
import { getStorage, removeFiles } from "@/services/storage";
import { checkUpload, UPLOAD_KINDS } from "./rules";

const target = z.object({ kind: z.enum(["video", "cover", "post", "hero", "resource"]), id: z.string().min(1).max(40) });
export type UploadTarget = z.infer<typeof target>;

/** The server chooses every key; the browser only proves which target a key belongs to. */
const prefix = ({ kind, id }: UploadTarget) => `${kind}s/${id}/`;

async function targetExists({ kind, id }: UploadTarget) {
  const db = getDb();
  if (kind === "hero") return id === "home";
  if (kind === "video") return Boolean(await db.lesson.findUnique({ where: { id } }));
  if (kind === "cover") return Boolean(await db.course.findUnique({ where: { id } }));
  if (kind === "post") return Boolean(await db.post.findUnique({ where: { id } }));
  return Boolean(await db.resource.findUnique({ where: { id } }));
}

/** Records the new file and returns the key it replaces. */
async function attach({ kind, id }: UploadTarget, key: string): Promise<string | null> {
  const db = getDb();
  if (kind === "video") {
    const old = await db.lesson.findUniqueOrThrow({ where: { id } });
    await db.lesson.update({ where: { id }, data: { videoKey: key } });
    return old.videoKey;
  }
  if (kind === "cover") {
    const old = await db.course.findUniqueOrThrow({ where: { id } });
    await db.course.update({ where: { id }, data: { coverKey: key } });
    return old.coverKey;
  }
  if (kind === "post") {
    const old = await db.post.findUniqueOrThrow({ where: { id } });
    await db.post.update({ where: { id }, data: { coverKey: key } });
    return old.coverKey;
  }
  if (kind === "resource") {
    const old = await db.resource.findUniqueOrThrow({ where: { id } });
    await db.resource.update({ where: { id }, data: { fileKey: key } });
    return old.fileKey;
  }
  const home = readSetting("home", (await db.siteSetting.findUnique({ where: { key: "home" } }))?.value);
  const value = { ...home, heroPhotoKey: key };
  await db.siteSetting.upsert({ where: { key: "home" }, update: { value }, create: { key: "home", value } });
  return home.heroPhotoKey;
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
  await removeFiles([await attach(to, key)]);
  revalidatePath("/", "layout");
  return true;
}

export async function cancelUpload(input: UploadTarget, key: string, uploadId: string) {
  await requireRole("ADMIN");
  const to = target.parse(input);
  if (key.startsWith(prefix(to))) await getStorage().abortUpload(key, uploadId);
}
