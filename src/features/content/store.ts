import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { getDb } from "@/lib/db";
import { isShowcase } from "@/lib/showcase";
import { readSetting, type SettingKey, type SettingValue } from "./settings";

export const getSetting = cache(async <K extends SettingKey>(key: K): Promise<SettingValue<K>> => {
  // Read per request only: the image is built without a database.
  await connection();
  if (isShowcase) return readSetting(key, null);
  try {
    return readSetting(key, (await getDb().siteSetting.findUnique({ where: { key } }))?.value);
  } catch (error) {
    // Public pages must still open when the database is unreachable.
    console.error(`Could not load the ${key} setting`, error);
    return readSetting(key, null);
  }
});
