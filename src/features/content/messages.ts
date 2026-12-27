import type { PrismaClient } from "../../generated/prisma/client.ts";
import { normalizePhone } from "../auth/phone.ts";

export const MESSAGES_PER_HOUR = 3;

/** The form is public, so the number of messages per sender and per address is limited. */
export async function sendMessage(db: PrismaClient, input: { name: string; phone: string; message: string; ip: string }) {
  const name = input.name.trim();
  const message = input.message.trim();
  const phone = normalizePhone(input.phone);
  if (name.length < 2 || name.length > 60 || !phone || message.length < 5 || message.length > 2000) return "invalid" as const;

  const since = new Date(Date.now() - 3_600_000);
  const [fromPhone, fromIp] = await Promise.all([
    db.contactMessage.count({ where: { phone, createdAt: { gt: since } } }),
    db.contactMessage.count({ where: { ip: input.ip, createdAt: { gt: since } } }),
  ]);
  // Many people can share one address, so that limit is wider.
  if (fromPhone >= MESSAGES_PER_HOUR || fromIp >= MESSAGES_PER_HOUR * 5) return "limited" as const;

  await db.contactMessage.create({ data: { name, phone, message, ip: input.ip } });
  return "sent" as const;
}
