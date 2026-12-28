export interface SmsProvider {
  sendOtp(phone: string, code: string): Promise<void>;
}

const TIMEOUT_MS = 10_000;

/**
 * Kavenegar verify/lookup. The template is created and approved in their panel
 * and holds one %token. Request shape follows their official SDK (kavenegar-node).
 */
export function kavenegar({ apiKey, template, fetch: send = fetch }: { apiKey: string; template: string; fetch?: typeof fetch }): SmsProvider {
  return {
    async sendOtp(phone, code) {
      let response: Response;
      try {
        response = await send(`https://api.kavenegar.com/v1/${encodeURIComponent(apiKey)}/verify/lookup.json`, {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ receptor: phone, token: code, template }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
      } catch {
        // The key is part of the address, so the original error must not reach the logs.
        throw new Error("Kavenegar could not be reached.");
      }
      const body = (await response.json().catch(() => null)) as { return?: { status?: number } } | null;
      if (body?.return?.status !== 200) {
        throw new Error(`Kavenegar refused the message (status ${body?.return?.status ?? response.status}).`);
      }
    },
  };
}

/** SMS.ir send/verify (https://sms.ir/rest-api/). `parameter` is the template placeholder without the # signs. */
export function smsir({ apiKey, templateId, parameter, fetch: send = fetch }: { apiKey: string; templateId: number; parameter: string; fetch?: typeof fetch }): SmsProvider {
  return {
    async sendOtp(phone, code) {
      const response = await send("https://api.sms.ir/v1/send/verify", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", "x-api-key": apiKey },
        body: JSON.stringify({ mobile: phone, templateId, parameters: [{ name: parameter, value: code }] }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body = (await response.json().catch(() => null)) as { status?: number } | null;
      if (!response.ok || body?.status !== 1) {
        throw new Error(`SMS.ir refused the message (status ${body?.status ?? response.status}).`);
      }
    },
  };
}
