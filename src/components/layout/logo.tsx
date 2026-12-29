import Link from "next/link";
import { site } from "@/config/site";
import styles from "./Navigation.module.css";

export function Logo() {
  return (
    <Link href="/" className={styles.logo} dir="ltr">
      <span aria-hidden className={`ep-mark ${styles.mark}`} />
      <span>
        <span className={styles.brand}>
          {site.name.replace(/Pro$/, "")}{site.name.endsWith("Pro") && <span>Pro</span>}
        </span>
        <span dir="rtl" className={styles.tagline}>{site.tagline}</span>
      </span>
    </Link>
  );
}
