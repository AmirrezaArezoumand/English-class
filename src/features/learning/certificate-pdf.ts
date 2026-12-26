import path from "node:path";
import { Document, Font, Page, renderToBuffer, Text, View } from "@react-pdf/renderer";
import { createElement as h } from "react";
import { site } from "../../config/site.ts";
import { formatDay } from "../../lib/jalali.ts";

// Resolved from the project root, where the server is started.
const font = (file: string) => path.join(process.cwd(), "src/features/learning/fonts", file);
Font.register({
  family: "Vazirmatn",
  fonts: [{ src: font("Vazirmatn-Regular.ttf") }, { src: font("Vazirmatn-Bold.ttf"), fontWeight: 700 }],
});
// Persian words must never be split with hyphens.
Font.registerHyphenationCallback((word) => [word]);

export type CertificateData = { fullName: string; courseTitle: string; code: string; issuedAt: Date; verifyUrl: string };

const ink = "#1A0B2E";
const violet = "#7C4DBA";
const gold = "#F5B83D";

export function renderCertificate(data: CertificateData) {
  const line = (text: string, style: object = {}) =>
    h(Text, { style: { textAlign: "center", direction: "rtl", marginBottom: 14, ...style } }, text);

  return renderToBuffer(
    h(
      Document,
      { title: `${site.name} - ${data.code}`, author: site.name, language: "fa" },
      h(
        Page,
        { size: "A4", orientation: "landscape", style: { fontFamily: "Vazirmatn", fontSize: 16, color: ink, padding: 24 } },
        h(
          View,
          { style: { flex: 1, borderWidth: 6, borderColor: ink, padding: 6 } },
          h(
            View,
            { style: { flex: 1, borderWidth: 1.5, borderColor: gold, justifyContent: "center", paddingHorizontal: 60 } },
            line(site.name, { fontSize: 20, fontWeight: 700, color: violet, direction: "ltr" }),
            line("گواهی پایان دوره", { fontSize: 36, fontWeight: 700 }),
            line("بدین‌وسیله گواهی می‌شود"),
            line(data.fullName, { fontSize: 30, fontWeight: 700, color: violet }),
            line(`دوره‌ی «${data.courseTitle}» را با موفقیت گذرانده است.`, { fontSize: 18 }),
            line(`تاریخ صدور: ${formatDay(data.issuedAt)}`, { marginTop: 18, fontSize: 13 }),
            line(`کد اعتبارسنجی: ${data.code}`, { fontSize: 13 }),
            line(data.verifyUrl, { fontSize: 11, color: violet, direction: "ltr", marginBottom: 0 }),
          ),
        ),
      ),
    ),
  );
}
