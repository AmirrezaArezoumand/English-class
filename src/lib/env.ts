import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(32),
  SMS_PROVIDER: z.enum(["console"]).default("console"),
});

export function getEnv() {
  return schema.parse(process.env);
}
