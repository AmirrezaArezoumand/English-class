/** The four colour themes. Their colours are in globals.css, their artwork in components/home/art.ts. */
export const palettes = [
  { id: "violet", label: "بنفش و طلایی", themeColor: "#16072b", swatch: ["#2b1152", "#f5b83d", "#7c4dba"] },
  { id: "royal", label: "آبی و قرمز", themeColor: "#04163d", swatch: ["#0f49a8", "#e8202f", "#ffffff"] },
  { id: "neon", label: "سرمه‌ای و سبز", themeColor: "#04142a", swatch: ["#0d3550", "#a5f22b", "#e8202f"] },
  { id: "sunset", label: "بنفش و نارنجی", themeColor: "#120a35", swatch: ["#3c1670", "#ffa914", "#22d3ee"] },
] as const;

export type PaletteId = (typeof palettes)[number]["id"];

export const DEFAULT_PALETTE: PaletteId = "violet";
export const PALETTE_COOKIE = "palette";

export function parsePalette(value: string | undefined): PaletteId {
  return palettes.find((palette) => palette.id === value)?.id ?? DEFAULT_PALETTE;
}
