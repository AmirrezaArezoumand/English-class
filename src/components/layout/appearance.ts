"use client";

import { useSyncExternalStore } from "react";

export const appearances = ["gold", "blue", "neon", "purple", "light"] as const;
type Appearance = typeof appearances[number];
export const themeNames: Record<Appearance, string> = {
  gold: "بنفش و طلایی",
  blue: "آبی",
  neon: "نئونی",
  purple: "بنفش و فیروزه‌ای",
  light: "سفید",
};

function subscribe(onChange: () => void) {
  window.addEventListener("appearancechange", onChange);
  return () => window.removeEventListener("appearancechange", onChange);
}

export function setAppearance(theme: Appearance) {
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event("appearancechange"));
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // When storage is unavailable, the setting lasts until refresh.
  }
}

export function useAppearance() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme as Appearance,
    () => appearances[0],
  );
}
