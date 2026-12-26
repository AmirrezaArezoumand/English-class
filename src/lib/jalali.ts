import { toEnglishDigits } from "../features/auth/phone.ts";

/** Iran has had no daylight saving time since 2022, so Tehran is always UTC+03:30. */
const TEHRAN_OFFSET_MS = 3.5 * 3_600_000;
const DAY_MS = 86_400_000;

const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });

function persianParts(time: number) {
  const get = (type: string) => Number(parts.formatToParts(time).find((p) => p.type === type)!.value);
  return [get("year"), get("month"), get("day")] as const;
}

/** "1405/10/12" and "18:30" in Tehran → the instant. Null when the date does not exist. */
export function parseTehran(date: string, time: string): Date | null {
  const d = /^(1[34]\d\d)[/-](\d{1,2})[/-](\d{1,2})$/.exec(toEnglishDigits(date).trim());
  const t = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(toEnglishDigits(time).trim());
  if (!d || !t) return null;
  const [year, month, day] = [Number(d[1]), Number(d[2]), Number(d[3])];
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  // Start near the answer and let the calendar in Intl confirm the exact day.
  const dayOfYear = (month <= 6 ? (month - 1) * 31 : 186 + (month - 7) * 30) + day - 1;
  const guess = Date.UTC(year + 621, 2, 21, 12) + dayOfYear * DAY_MS;
  for (let shift = -3; shift <= 3; shift++) {
    const noon = guess + shift * DAY_MS;
    const [y, m, dd] = persianParts(noon);
    if (y === year && m === month && dd === day) {
      return new Date(noon - 12 * 3_600_000 + (Number(t[1]) * 60 + Number(t[2])) * 60_000 - TEHRAN_OFFSET_MS);
    }
  }
  return null;
}

/** The reverse, to fill a form: ASCII digits. */
export function toTehranFields(instant: Date) {
  const local = instant.getTime() + TEHRAN_OFFSET_MS;
  const [y, m, d] = persianParts(local);
  const pad = (n: number) => String(n).padStart(2, "0");
  return { date: `${y}/${pad(m)}/${pad(d)}`, time: new Date(local).toISOString().slice(11, 16) };
}

const longDate = new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Tehran" });

/** "یکشنبه ۲۰ دی ۱۴۰۵". Put together by hand, because the built-in order differs between ICU versions. */
export function formatDay(date: Date) {
  const get = (type: string) => longDate.formatToParts(date).find((p) => p.type === type)!.value;
  return `${get("weekday")} ${get("day")} ${get("month")} ${get("year")}`;
}
export const formatTime = (date: Date) =>
  date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tehran" });
export const formatWhen = (date: Date) => `${formatDay(date)}، ساعت ${formatTime(date)}`;
