import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { consumeOtp, issueOtp, MAX_ATTEMPTS, MAX_PER_IP_PER_HOUR, OTP_TTL_MS } from "./otp.ts";

const url = process.env.TEST_DATABASE_URL;

describe("one-time codes (needs TEST_DATABASE_URL)", { skip: !url }, () => {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const deps = { db, secret: "test-secret-test-secret-test-secret" };
  const phone = "09121234567";
  const issue = async (now?: Date) => {
    const result = await issueOtp({ ...deps, now }, phone, "1.1.1.1");
    assert.ok(result.ok);
    return result.code;
  };
  const wrong = (code: string) => (code === "00000" ? "11111" : "00000");

  // This deletes rows: point TEST_DATABASE_URL at a throwaway database.
  beforeEach(async () => { await db.otpCode.deleteMany(); });
  after(async () => { await db.$disconnect(); });

  test("stores only a hash and accepts the code once", async () => {
    const code = await issue();
    const row = await db.otpCode.findFirstOrThrow();
    assert.notEqual(row.codeHash, code);
    assert.equal(await consumeOtp(deps, phone, code), true);
    assert.equal(await consumeOtp(deps, phone, code), false);
  });

  test("rejects an expired code", async () => {
    const start = new Date();
    const code = await issue(start);
    const later = new Date(start.getTime() + OTP_TTL_MS + 1);
    assert.equal(await consumeOtp({ ...deps, now: later }, phone, code), false);
  });

  test("locks the code after too many wrong guesses, even in parallel", async () => {
    const code = await issue();
    await Promise.all(Array.from({ length: MAX_ATTEMPTS * 3 }, () => consumeOtp(deps, phone, wrong(code))));
    assert.equal((await db.otpCode.findFirstOrThrow()).attempts, MAX_ATTEMPTS);
    assert.equal(await consumeOtp(deps, phone, code), false);
  });

  test("parallel requests create only one code", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => issueOtp(deps, phone, "1.1.1.1")));
    assert.equal(results.filter((r) => r.ok).length, 1);
  });

  test("limits requests per IP", async () => {
    for (let i = 0; i < MAX_PER_IP_PER_HOUR; i++) {
      assert.ok((await issueOtp(deps, `0912000${String(i).padStart(4, "0")}`, "2.2.2.2")).ok);
    }
    assert.deepEqual(await issueOtp(deps, "09129999999", "2.2.2.2"), { ok: false, reason: "limit" });
  });
});
