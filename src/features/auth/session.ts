import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@/generated/prisma/enums";
import { getDb } from "@/lib/db";
import { isShowcase } from "@/lib/showcase";
import { hashToken, newToken, SESSION_TTL_MS } from "./session-token";

const COOKIE = "session";

export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await getDb().session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await getDb().session.create({ data: { userId, tokenHash: hashToken(token), expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await getDb().session.deleteMany({ where: { tokenHash: hashToken(token) } });
  store.delete(COOKIE);
}

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || isShowcase) return null;
  const session = await getDb().session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  return session && session.expiresAt > new Date() ? session.user : null;
});

export async function requireUser() {
  return (await getCurrentUser()) ?? redirect("/login");
}

/** Signed-in users without the role get a 404, so admin pages are not revealed. */
export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) notFound();
  return user;
}
