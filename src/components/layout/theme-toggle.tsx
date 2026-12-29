"use client";

import { appearances, setAppearance, themeNames, useAppearance } from "./appearance";
import styles from "./Navigation.module.css";

export function ThemeToggle() {
  const appearance = useAppearance();
  return (
    <fieldset className={styles.themes}>
      <legend>رنگ‌بندی سایت</legend>
      <div>
        {appearances.map((value) => (
          <button key={value} type="button" aria-pressed={appearance === value} onClick={() => setAppearance(value)}>
            <span data-color={value} />
            {themeNames[value]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
