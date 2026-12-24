import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ThemeScript } from "@/components/layout/theme-script";
import { site } from "@/config/site";
import { getCurrentUser } from "@/features/auth/session";
import "./globals.css";

const vazirmatn = localFont({
  src: "./fonts/vazirmatn.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const signedIn = Boolean(await getCurrentUser());
  return (
    <html lang="fa" dir="rtl" data-theme="dark" data-scroll-behavior="smooth" className={vazirmatn.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="font-sans antialiased pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-50 btn-primary rounded-full focus:px-4 focus:py-2">
          رفتن به محتوای اصلی
        </a>
        <Header signedIn={signedIn} />
        <main id="main">{children}</main>
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
