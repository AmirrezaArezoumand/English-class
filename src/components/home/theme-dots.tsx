"use client";

import { appearances, setAppearance, themeNames, useAppearance } from "@/components/layout/appearance";
import styles from "./Home.module.css";

export function ThemeDots() {
  const appearance = useAppearance();
  return (
    <div role="group" aria-label="انتخاب رنگ‌بندی" dir="ltr" className={styles.dots}>
      {appearances.map((color) => (
        <button key={color} type="button" data-color={color} aria-label={themeNames[color]} title={themeNames[color]}
          aria-pressed={appearance === color} onClick={() => setAppearance(color)} />
      ))}
    </div>
  );
}
