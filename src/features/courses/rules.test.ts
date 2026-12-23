import assert from "node:assert/strict";
import { test } from "node:test";
import { canWatch, checkUpload, PART_SIZE, tomanToRial } from "./rules.ts";

const student = { isAdmin: false, isEnrolled: false, isFreeLesson: false, courseStatus: "PUBLISHED" } as const;

test("paid lessons need an enrollment; free lessons do not", () => {
  assert.equal(canWatch(student), false);
  assert.equal(canWatch({ ...student, isEnrolled: true }), true);
  assert.equal(canWatch({ ...student, isFreeLesson: true }), true);
});

test("drafts are admin only, archived courses stay with their students", () => {
  const draft = { ...student, courseStatus: "DRAFT", isFreeLesson: true, isEnrolled: true } as const;
  assert.equal(canWatch(draft), false);
  assert.equal(canWatch({ ...draft, isAdmin: true }), true);
  assert.equal(canWatch({ ...student, courseStatus: "ARCHIVED", isEnrolled: true }), true);
  assert.equal(canWatch({ ...student, courseStatus: "ARCHIVED", isFreeLesson: true }), false);
});

test("uploads are limited by type and size", () => {
  assert.deepEqual(checkUpload("video", "video/mp4", PART_SIZE + 1), { extension: "mp4", partCount: 2 });
  assert.equal(checkUpload("video", "text/html", 10), null);
  assert.equal(checkUpload("cover", "image/svg+xml", 10), null);
  assert.equal(checkUpload("cover", "image/png", 6 * 1024 * 1024), null);
  assert.equal(checkUpload("video", "video/mp4", 0), null);
});

test("prices are typed in toman and stored in rial", () => {
  assert.equal(tomanToRial("۱٬۵۰۰٬۰۰۰"), 15_000_000n);
  assert.equal(tomanToRial("0"), 0n);
  assert.equal(tomanToRial("-5"), null);
  assert.equal(tomanToRial("12.5"), null);
});
