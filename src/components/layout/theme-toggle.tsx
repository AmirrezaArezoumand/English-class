"use client";

import { setAppearance, useAppearance } from "./appearance";
import styles from "./Navigation.module.css";

const themes = [
  ["blue", "آبی"],
  ["neon", "نئونی"],
  ["purple", "بنفش"],
  ["light", "روشن"],
] as const;

export function ThemeToggle() {
  const appearance = useAppearance();
  return (
    <fieldset className={styles.themes}>
      <legend>رنگ‌بندی سایت</legend>
      <div>
        {themes.map(([value, name]) => (
          <button key={value} type="button" aria-pressed={appearance === value} onClick={() => setAppearance(value)}>
            <span data-color={value} />
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
