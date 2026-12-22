import "server-only";
import { getEnv } from "@/lib/env";

export interface SmsProvider {
  sendOtp(phone: string, code: string): Promise<void>;
}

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
  getEnv();
  return consoleProvider;
}
