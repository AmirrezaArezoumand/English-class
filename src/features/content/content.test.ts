import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { MESSAGES_PER_HOUR, sendMessage } from "./messages.ts";
import { readSetting, SETTINGS, visibleStats } from "./settings.ts";
import { parseText } from "./text.ts";

test("completes stored settings from the defaults and ignores broken ones", () => {
  assert.equal(readSetting("home", { subtitle: "new" }).subtitle, "new");
  assert.equal(readSetting("home", { subtitle: "new" }).titleLine1, SETTINGS.home.fallback.titleLine1);
  assert.deepEqual(readSetting("home", { faq: "broken" }), SETTINGS.home.fallback);
  assert.deepEqual(readSetting("about", null), SETTINGS.about.fallback);
});

test("shows only filled and enabled stats", () => {
  const stats = [
    { label: "a", value: "1", isVisible: true },
    { label: "b", value: "", isVisible: true },
    { label: "c", value: "2", isVisible: false },
  ];
  assert.deepEqual(visibleStats(stats).map((s) => s.label), ["a"]);
});

test("splits text into headings, lists and paragraphs and keeps markup as text", () => {
  assert.deepEqual(parseText("## Title\r\nfirst\nsecond\n- a\n- b\n\n<script>x</script>"), [
    { type: "heading", text: "Title" },
    { type: "paragraph", text: "first\nsecond" },
    { type: "list", items: ["a", "b"] },
    { type: "paragraph", text: "<script>x</script>" },
  ]);
});

const url = process.env.TEST_DATABASE_URL;

describe("contact messages (needs TEST_DATABASE_URL)", { skip: !url }, () => {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  beforeEach(async () => { await db.contactMessage.deleteMany(); });
  after(async () => { await db.contactMessage.deleteMany(); await db.$disconnect(); });

  const send = (phone: string, message = "a question") => sendMessage(db, { name: "Sara", phone, message, ip: "1.2.3.4" });

  test("validates and limits messages", async () => {
    assert.equal(await send("123"), "invalid");
    assert.equal(await send("09120000001", "x"), "invalid");
    for (let i = 0; i < MESSAGES_PER_HOUR; i++) assert.equal(await send("۰۹۱۲۰۰۰۰۰۰۱"), "sent");
    assert.equal(await send("09120000001"), "limited");
    assert.equal(await send("09120000002"), "sent");
  });
});
