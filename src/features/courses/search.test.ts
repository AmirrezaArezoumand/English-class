import assert from "node:assert/strict";
import { test } from "node:test";
import { courseSearch, matchesSample, MAX_COURSE_QUERY } from "./search.ts";

test("absent, blank and repeated course queries leave the other filters alone", () => {
  for (const q of [undefined, "  ", ["a", "b"]]) {
    assert.deepEqual(courseSearch(q), { q: "", filter: {} });
  }
});

test("course search escapes LIKE syntax only for the database, preserving the visible query", () => {
  const { q, filter } = courseSearch("  گرامر\0 10%_\\  ");
  assert.equal(q, "گرامر 10%_\\");
  assert.deepEqual(filter.OR?.[0], { title: { contains: "گرامر 10\\%\\_\\\\", mode: "insensitive" } });
  assert.equal(courseSearch("a".repeat(200)).q.length, MAX_COURSE_QUERY);
});

test("sample search combines level and topic with literal case-insensitive text", () => {
  const course = {
    title: "گرامر پایه", level: "A1", topic: "گرامر", slug: "grammar", summary: "حال ساده", description: "Simple present",
  };
  assert.equal(matchesSample(course, "گرامر", "A1", "گرامر"), true);
  assert.equal(matchesSample(course, "PRESENT"), true);
  assert.equal(matchesSample(course, "گرامر", "C1"), false);
  assert.equal(matchesSample(course, "", "A1", "آزمون"), false);
  assert.equal(matchesSample(course, "%"), false);
});
