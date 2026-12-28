"use client";

// Replaces the root layout when it fails, so it cannot rely on the site's styles.
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ background: "#1A0B2E", color: "#F8F5FF", fontFamily: "system-ui", textAlign: "center", padding: "6rem 1rem" }}>
        <h1>مشکلی پیش آمد</h1>
        <p>سایت موقتاً در دسترس نیست. کمی بعد دوباره تلاش کنید.</p>
        <button type="button" onClick={reset} style={{ padding: "0.75rem 1.5rem", borderRadius: "999px", border: 0, background: "#F5B83D", color: "#1A0B2E", cursor: "pointer" }}>تلاش دوباره</button>
      </body>
    </html>
  );
}
