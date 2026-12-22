import assert from "node:assert/strict";
import { test } from "node:test";
import { toPersianNumber } from "./format.ts";
import { stats, visibleStats } from "./stats.ts";

test("no stats are shown before real data is entered", () => {
  assert.deepEqual(visibleStats(stats), []);
});

test("a stat needs both a value and the visible flag", () => {
  const result = visibleStats([
    { label: "a", value: "1", isVisible: true },
    { label: "b", value: " ", isVisible: true },
    { label: "c", value: "3", isVisible: false },
  ]);
  assert.deepEqual(result.map((stat) => stat.label), ["a"]);
});

test("numbers are formatted with Persian digits", () => {
  assert.equal(toPersianNumber(16), "۱۶");
});
