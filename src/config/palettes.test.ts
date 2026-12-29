import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_PALETTE, palettes, parsePalette } from "./palettes.ts";

test("four themes are offered and the first is the default", () => {
  assert.equal(palettes.length, 4);
  assert.equal(palettes[0].id, DEFAULT_PALETTE);
});

test("a saved theme is accepted", () => {
  for (const { id } of palettes) assert.equal(parsePalette(id), id);
});

test("a missing or forged cookie falls back to the default theme", () => {
  for (const value of [undefined, "", "pink", "__proto__"]) assert.equal(parsePalette(value), DEFAULT_PALETTE);
});
