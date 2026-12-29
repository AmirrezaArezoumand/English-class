"use client";

import { appearances } from "./appearance";

// Keep the previous light preference. Legacy "dark" uses the new blue default.
const script = `try{const t=localStorage.getItem("theme");if(${JSON.stringify(appearances)}.includes(t))document.documentElement.dataset.theme=t}catch(e){}`;

/**
 * Executable only in the server's HTML. When React renders it again in the browser
 * (error and not-found pages) it is inert, which avoids React's script-tag warning.
 * See Next.js docs: guides/preventing-flash-before-hydration.
 */
export function ThemeScript({ nonce }: { nonce?: string }) {
  return (
    <script
      nonce={nonce}
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
