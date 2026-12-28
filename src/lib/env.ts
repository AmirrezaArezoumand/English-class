import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(32),
});

const smsSchema = z.discriminatedUnion("SMS_PROVIDER", [
  z.object({ SMS_PROVIDER: z.literal("console") }),
  z.object({ SMS_PROVIDER: z.literal("kavenegar"), KAVENEGAR_API_KEY: z.string().min(1), KAVENEGAR_TEMPLATE: z.string().min(1) }),
  z.object({
    SMS_PROVIDER: z.literal("smsir"),
    SMSIR_API_KEY: z.string().min(1),
    SMSIR_TEMPLATE_ID: z.coerce.number().int().positive(),
    SMSIR_PARAMETER: z.string().min(1).default("Code"),
  }),
]);

export function getSmsEnv() {
  return smsSchema.parse({ ...process.env, SMS_PROVIDER: process.env.SMS_PROVIDER || "console" });
}

const storageSchema = z.object({
  S3_ENDPOINT: z.url(),
  S3_REGION: z.string().default("us-east-1"),
  S3_BUCKET: z.string().min(3),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
});

const paymentSchema = z.object({
  APP_ORIGIN: z.url().default("http://localhost:3000"),
  PAYMENT_PROVIDER: z.enum(["mock", "zarinpal"]).default("mock"),
  ZARINPAL_MERCHANT_ID: z.string().default(""),
  ZARINPAL_SANDBOX: z.enum(["true", "false"]).default("false"),
});

export function getPaymentEnv() {
  return paymentSchema.parse(process.env);
}

/** Kept apart so that sign-in works before storage is configured. */
export function getStorageEnv() {
  return storageSchema.parse(process.env);
}

export function getEnv() {
  return schema.parse(process.env);
}
