import "server-only";
import { getSmsEnv } from "@/lib/env";
import { kavenegar, smsir, type SmsProvider } from "./providers";

export type { SmsProvider };

/** Development only: prints the code in the server terminal. */
const consoleProvider: SmsProvider = {
  async sendOtp(phone, code) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("No real SMS provider is configured.");
    }
    console.log(`\n[sms] ${phone} → code: ${code}\n`);
  },
};

export function getSmsProvider(): SmsProvider {
  const env = getSmsEnv();
  if (env.SMS_PROVIDER === "kavenegar") return kavenegar({ apiKey: env.KAVENEGAR_API_KEY, template: env.KAVENEGAR_TEMPLATE });
  if (env.SMS_PROVIDER === "smsir") return smsir({ apiKey: env.SMSIR_API_KEY, templateId: env.SMSIR_TEMPLATE_ID, parameter: env.SMSIR_PARAMETER });
  return consoleProvider;
}
