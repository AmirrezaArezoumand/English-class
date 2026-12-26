/** Meeting links are shown as clickable links, so only https is accepted. Empty means "not set yet". */
export function meetingUrl(input: string): string | null | undefined {
  const value = input.trim();
  if (!value) return null;
  return URL.canParse(value) && new URL(value).protocol === "https:" ? value : undefined;
}
