import assert from "node:assert/strict";
import { test } from "node:test";
import { zarinpal } from "./zarinpal.ts";

function fake(status: number, data: object) {
  const calls: { url: string; body: Record<string, unknown> }[] = [];
  const send = (async (url: string, init: { body: string }) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ data, errors: [] }), { status });
  }) as unknown as typeof fetch;
  return { calls, gateway: zarinpal({ merchantId: "m", sandbox: true, fetch: send }) };
}

const order = { amountRial: 500_000n, description: "d", callbackUrl: "https://s/cb", mobile: "09120000000", orderId: "o" };

test("sends the amount in rial and builds the payment page address", async () => {
  const { calls, gateway } = fake(200, { code: 100, authority: "S123" });
  assert.deepEqual(await gateway.start(order), { authority: "S123", redirectUrl: "https://sandbox.zarinpal.com/pg/StartPay/S123" });
  assert.equal(calls[0].url, "https://sandbox.zarinpal.com/pg/v4/payment/request.json");
  assert.equal(calls[0].body.amount, 500_000);
  assert.equal(calls[0].body.currency, "IRR");
});

test("treats 100 and 101 as paid, other codes as not paid, server errors as unknown", async () => {
  const input = { authority: "S123", amountRial: 500_000n };
  for (const code of [100, 101]) assert.equal((await fake(200, { code, ref_id: 7 }).gateway.verify(input)).paid, true);
  assert.equal((await fake(200, { code: -51 }).gateway.verify(input)).paid, false);
  await assert.rejects(fake(502, {}).gateway.verify(input));
});
