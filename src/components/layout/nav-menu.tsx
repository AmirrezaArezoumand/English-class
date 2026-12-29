"use client";

import { Search } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import styles from "./Navigation.module.css";

type Props = {
  label: string;
  trigger: ReactNode;
  children: ReactNode;
  buttonClass: string;
  onOpen?: () => void;
};

/** Navigation disclosures contain ordinary links and form controls, with native Tab order. */
export function NavMenu({ label, trigger, children, buttonClass, onOpen }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={container} className={styles.menu}>
      <button
        ref={button}
        type="button"
        className={buttonClass}
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
      >
        {trigger}
      </button>
      <div
        id={id}
        hidden={!open}
        className={styles.popup}
        onClick={(event) => {
          if ((event.target as Element).closest("a")) setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function CourseSearch() {
  return (
    <form className={styles.search} action="/courses" method="get" role="search">
      <button type="submit" aria-label="جستجو"><Search aria-hidden strokeWidth={3} /></button>
      <input type="search" name="q" maxLength={100} aria-label="جستجو در دوره‌ها" placeholder="جستجو در دوره‌ها..." />
    </form>
  );
}
