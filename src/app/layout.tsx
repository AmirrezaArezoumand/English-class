import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource/caveat/latin-600.css";
import { GoldGradient } from "@/components/ui/gold-icon";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ThemeScript } from "@/components/layout/theme-script";
import { palettes } from "@/config/palettes";
import { site } from "@/config/site";
import { getCurrentUser } from "@/features/auth/session";
import { getPalette } from "@/features/theme/server";
import { appOrigin } from "@/lib/origin";
import "./globals.css";

const vazirmatn = localFont({
  src: "./fonts/vazirmatn.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
});

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(appOrigin()),
    title: { default: site.name, template: `%s | ${site.name}` },
    description: site.description,
    alternates: { canonical: "./" },
    openGraph: { type: "website", locale: "fa_IR", siteName: site.name, url: "./" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const current = await getPalette();
  return { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: palettes.find((p) => p.id === current)!.themeColor };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const signedIn = Boolean(await getCurrentUser());
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const palette = await getPalette();
  return (
    <html lang="fa" dir="rtl" data-theme="dark" data-palette={palette} data-scroll-behavior="smooth" className={vazirmatn.variable} suppressHydrationWarning>
      <head>
        <ThemeScript nonce={nonce} />
      </head>
      <body className="font-sans antialiased pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-50 btn-primary rounded-full focus:px-4 focus:py-2">
          رفتن به محتوای اصلی
        </a>
        <GoldGradient />
        <Header signedIn={signedIn} palette={palette} />
        <main id="main">{children}</main>
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
