import { cookies } from "next/headers";
import { PALETTE_COOKIE, parsePalette } from "@/config/palettes";

/** Read on the server, so the page arrives already coloured and only that theme's images load. */
export async function getPalette() {
  return parsePalette((await cookies()).get(PALETTE_COOKIE)?.value);
}
