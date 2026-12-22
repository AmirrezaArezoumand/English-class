import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizePhone } from "./phone.ts";

test("accepts common formats and Persian digits", () => {
  for (const input of ["09121234567", "9121234567", "+98 912 123 4567", "00989121234567", "۰۹۱۲۱۲۳۴۵۶۷"]) {
    assert.equal(normalizePhone(input), "09121234567", input);
  }
});

test("rejects anything that is not an Iranian mobile number", () => {
  for (const input of ["", "0912123456", "02112345678", "091212345678", "abc"]) {
    assert.equal(normalizePhone(input), null, input);
  }
});
