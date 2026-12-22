"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be unavailable; the choice then lasts for this page only.
    }
  }

  return (
    <button type="button" onClick={toggle} className="icon-button" aria-label="تغییر حالت روشن و تیره">
      <Sun aria-hidden className="size-5 [[data-theme=light]_&]:hidden" />
      <Moon aria-hidden className="hidden size-5 [[data-theme=light]_&]:block" />
    </button>
  );
}
