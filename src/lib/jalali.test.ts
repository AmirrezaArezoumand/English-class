import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDay, parseTehran, toTehranFields } from "./jalali.ts";

test("converts known Jalali dates, including Persian digits", () => {
  assert.equal(parseTehran("1405/01/01", "00:00")?.toISOString(), "2026-03-20T20:30:00.000Z");
  assert.equal(parseTehran("۱۴۰۵/۱۰/۱۱", "۱۸:۳۰")?.toISOString(), "2027-01-01T15:00:00.000Z");
});

test("rejects dates that do not exist, and handles the leap day", () => {
  assert.equal(parseTehran("1405/12/30", "10:00"), null);
  assert.ok(parseTehran("1403/12/30", "10:00"));
  assert.equal(parseTehran("1405/07/31", "10:00"), null);
  assert.equal(parseTehran("1405/10/11", "24:00"), null);
});

test("round-trips every day of two years", () => {
  for (let i = 0; i < 730; i++) {
    const instant = new Date(Date.UTC(2026, 0, 1, 9) + i * 86_400_000);
    const { date, time } = toTehranFields(instant);
    assert.equal(parseTehran(date, time)?.getTime(), instant.getTime(), date);
  }
});

test("writes the day in the Persian order", () => {
  assert.equal(formatDay(parseTehran("1405/10/20", "17:00")!), "یکشنبه ۲۰ دی ۱۴۰۵");
});
