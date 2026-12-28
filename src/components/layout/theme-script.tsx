"use client";

// Runs before first paint so the saved theme never flashes. Dark is the default.
const script = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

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
