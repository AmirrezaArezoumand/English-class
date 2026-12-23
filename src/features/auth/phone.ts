/** Converts Persian and Arabic-Indic digits to ASCII. */
export function toEnglishDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩]/g, (char) => String(char.charCodeAt(0) & 0xf));
}

/** Returns an Iranian mobile number as 09xxxxxxxxx, or null when invalid. */
export function normalizePhone(input: string): string | null {
  const digits = toEnglishDigits(input).replace(/[\s()-]/g, "");
  const match = /^(?:\+98|0098|98|0)?(9\d{9})$/.exec(digits);
  return match ? `0${match[1]}` : null;
}
