"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/features/auth/session";
import { getDb } from "@/lib/db";
import { removeFiles } from "@/services/storage";
import { aboutSchema, contactSchema, homeSchema, readSetting, type SettingKey } from "./settings";

const id = z.string().min(1).max(40);
const status = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
/** Public pages show this content, so everything is refreshed. */
const done = () => revalidatePath("/", "layout");

const postSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80),
  summary: z.string().trim().min(1).max(300),
  body: z.string().trim().min(1).max(30_000),
  status,
});

export async function savePost(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const data = postSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return "همه‌ی فیلدها را پر کنید. نشانی فقط حروف کوچک انگلیسی، عدد و خط تیره است.";
  const db = getDb();
  const postId = String(form.get("id") ?? "");
  const clash = await db.post.findUnique({ where: { slug: data.data.slug } });
  if (clash && clash.id !== postId) return "این نشانی برای مطلب دیگری استفاده شده است.";

  const old = postId ? await db.post.findUniqueOrThrow({ where: { id: postId } }) : null;
  const publishedAt = old?.publishedAt ?? (data.data.status === "PUBLISHED" ? new Date() : null);
  if (old) {
    await db.post.update({ where: { id: old.id }, data: { ...data.data, publishedAt } });
    done();
    return "ذخیره شد.";
  }
  const post = await db.post.create({ data: { ...data.data, publishedAt } });
  done();
  redirect(`/admin/posts/${post.id}`);
}

export async function deletePost(form: FormData) {
  await requireRole("ADMIN");
  const post = await getDb().post.delete({ where: { id: id.parse(form.get("id")) } });
  await removeFiles([post.coverKey]);
  done();
  redirect("/admin/posts");
}

const resourceSchema = z.object({ title: z.string().trim().min(2).max(120), description: z.string().trim().max(300), status });

export async function saveResource(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const data = resourceSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return "عنوان را بنویسید.";
  const resourceId = String(form.get("id") ?? "");
  if (resourceId) {
    await getDb().resource.update({ where: { id: resourceId }, data: data.data });
    done();
    return "ذخیره شد.";
  }
  await getDb().resource.create({ data: data.data });
  done();
  return "ساخته شد. حالا فایلش را آپلود کنید.";
}

export async function deleteResource(form: FormData) {
  await requireRole("ADMIN");
  const resource = await getDb().resource.delete({ where: { id: id.parse(form.get("id")) } });
  await removeFiles([resource.fileKey]);
  done();
}

async function store(key: SettingKey, value: object) {
  await getDb().siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  done();
}

const current = async (key: SettingKey) => readSetting(key, (await getDb().siteSetting.findUnique({ where: { key } }))?.value);

export async function saveHome(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const get = (name: string) => String(form.get(name) ?? "");
  const rows = <T>(count: number, row: (i: number) => T) => Array.from({ length: count }, (_, i) => row(i));
  const home = await current("home");
  const parsed = homeSchema.safeParse({
    ...home,
    ...Object.fromEntries(["badge", "titleLine1", "titleLine2", "titleLine3", "subtitle", "cardTitle", "ctaTitle", "ctaText"].map((k) => [k, get(k)])),
    benefits: rows(4, (i) => get(`benefit${i}`)),
    facts: rows(4, (i) => ({ title: get(`factTitle${i}`), text: get(`factText${i}`) })),
    steps: rows(4, (i) => ({ title: get(`stepTitle${i}`), text: get(`stepText${i}`) })),
    faq: rows(8, (i) => ({ q: get(`faqQ${i}`), a: get(`faqA${i}`) })),
    stats: rows(4, (i) => ({ label: get(`statLabel${i}`), value: get(`statValue${i}`), isVisible: form.get(`statShow${i}`) === "on" })),
  });
  if (!parsed.success) return "یکی از متن‌ها بیش از اندازه بلند است.";
  await store("home", parsed.data);
  return "ذخیره شد.";
}

export async function removeHeroPhoto() {
  await requireRole("ADMIN");
  const home = await current("home");
  const key = "heroPhotoKey" in home ? home.heroPhotoKey : null;
  await store("home", { ...home, heroPhotoKey: null });
  await removeFiles([key]);
}

export async function saveAbout(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const parsed = aboutSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "متن بیش از اندازه بلند است.";
  await store("about", parsed.data);
  return "ذخیره شد.";
}

export async function saveContact(_: string, form: FormData): Promise<string> {
  await requireRole("ADMIN");
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "یکی از متن‌ها بیش از اندازه بلند است.";
  await store("contact", parsed.data);
  return "ذخیره شد.";
}

export async function toggleMessage(form: FormData) {
  await requireRole("ADMIN");
  await getDb().contactMessage.update({ where: { id: id.parse(form.get("id")) }, data: { handled: form.get("handled") === "true" } });
  done();
}

export async function deleteMessage(form: FormData) {
  await requireRole("ADMIN");
  await getDb().contactMessage.delete({ where: { id: id.parse(form.get("id")) } });
  done();
}

export async function changeRole(form: FormData) {
  const admin = await requireRole("ADMIN");
  const userId = id.parse(form.get("id"));
  // Changing your own role could leave the site with no admin.
  if (userId === admin.id) return;
  await getDb().user.update({ where: { id: userId }, data: { role: z.enum(["ADMIN", "TEACHER", "STUDENT"]).parse(form.get("role")) } });
  done();
}
