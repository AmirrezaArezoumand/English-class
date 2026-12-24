import type { PaymentGateway } from "./types.ts";

type Options = { merchantId: string; sandbox: boolean; fetch?: typeof fetch };
type Body = { data?: { code?: number; authority?: string; ref_id?: number | string; card_pan?: string } };

export function zarinpal({ merchantId, sandbox, fetch: send = fetch }: Options): PaymentGateway {
  const host = sandbox ? "https://sandbox.zarinpal.com" : "https://payment.zarinpal.com";

  async function call(method: "request" | "verify", payload: object) {
    const response = await send(`${host}/pg/v4/payment/${method}.json`, {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({ merchant_id: merchantId, ...payload }),
      signal: AbortSignal.timeout(15_000),
    });
    // A server error says nothing about the money, so it must not count as "not paid".
    if (response.status >= 500) throw new Error(`Zarinpal ${method}: HTTP ${response.status}`);
    return ((await response.json()) as Body).data;
  }

  return {
    name: "zarinpal",
    async start({ amountRial, description, callbackUrl, mobile, orderId }) {
      const data = await call("request", {
        amount: Number(amountRial),
        currency: "IRR",
        description,
        callback_url: callbackUrl,
        metadata: { mobile, order_id: orderId },
      });
      if (data?.code !== 100 || !data.authority) throw new Error(`Zarinpal refused the request (code ${data?.code ?? "?"})`);
      return { authority: data.authority, redirectUrl: `${host}/pg/StartPay/${data.authority}` };
    },
    async verify({ authority, amountRial }) {
      const data = await call("verify", { authority, amount: Number(amountRial) });
      // 101 means this payment was already verified once.
      if (data?.code !== 100 && data?.code !== 101) return { paid: false };
      return { paid: true, refId: String(data.ref_id ?? ""), cardPan: data.card_pan ?? null };
    },
  };
}
