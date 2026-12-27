import "server-only";
import { cache } from "react";
import { getDb } from "@/lib/db";
import { readSetting, type SettingKey, type SettingValue } from "./settings";

export const getSetting = cache(async <K extends SettingKey>(key: K): Promise<SettingValue<K>> => {
  try {
    return readSetting(key, (await getDb().siteSetting.findUnique({ where: { key } }))?.value);
  } catch (error) {
    // Public pages must still open when the database is unreachable.
    console.error(`Could not load the ${key} setting`, error);
    return readSetting(key, null);
  }
});
