import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { kavenegar, smsir } from "./providers.ts";

function fake(status: number, body: unknown) {
  const calls: { url: string; init: RequestInit }[] = [];
  const send = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { calls, send };
}

describe("sms providers", () => {
  test("kavenegar posts the template and token", async () => {
    const { calls, send } = fake(200, { return: { status: 200 } });
    await kavenegar({ apiKey: "k", template: "login", fetch: send }).sendOtp("09121234567", "12345");
    assert.equal(calls[0].url, "https://api.kavenegar.com/v1/k/verify/lookup.json");
    assert.equal(String(calls[0].init.body), "receptor=09121234567&token=12345&template=login");
  });

  test("kavenegar errors never carry the key", async () => {
    const refused = fake(200, { return: { status: 424 } });
    await assert.rejects(kavenegar({ apiKey: "secret-key", template: "x", fetch: refused.send }).sendOtp("09121234567", "1"), /status 424/);
    const offline = (async () => {
      throw new Error("failed: https://api.kavenegar.com/v1/secret-key/");
    }) as unknown as typeof fetch;
    await assert.rejects(
      kavenegar({ apiKey: "secret-key", template: "x", fetch: offline }).sendOtp("09121234567", "1"),
      (error: Error) => !error.message.includes("secret-key") && error.cause === undefined,
    );
  });

  test("sms.ir sends the key in a header and checks the body status", async () => {
    const { calls, send } = fake(200, { status: 1 });
    await smsir({ apiKey: "k", templateId: 100000, parameter: "Code", fetch: send }).sendOtp("09121234567", "12345");
    assert.equal((calls[0].init.headers as Record<string, string>)["x-api-key"], "k");
    assert.deepEqual(JSON.parse(String(calls[0].init.body)), { mobile: "09121234567", templateId: 100000, parameters: [{ name: "Code", value: "12345" }] });
    const refused = fake(200, { status: 102 });
    await assert.rejects(smsir({ apiKey: "k", templateId: 1, parameter: "Code", fetch: refused.send }).sendOtp("09121234567", "1"), /status 102/);
  });
});
