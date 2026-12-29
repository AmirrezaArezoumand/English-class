"use client";

import { setAppearance, useAppearance } from "@/components/layout/appearance";
import styles from "./Home.module.css";

const colors = [["blue", "آبی"], ["neon", "نئونی"], ["purple", "بنفش"]] as const;

export function ThemeDots() {
  const appearance = useAppearance();
  return (
    <div role="group" aria-label="انتخاب رنگ‌بندی" dir="ltr" className={styles.dots}>
      {colors.map(([color, label]) => (
        <button key={color} type="button" aria-label={label} title={label}
          aria-pressed={appearance === color} onClick={() => setAppearance(color)} />
      ))}
    </div>
  );
}
