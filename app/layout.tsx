import { origin } from "@/lib/seo";
import { Analytics } from "@/components/Analytics";
import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { searchItems } from "@/data/catalog";
import MobileBottomNav from "@/components/MobileBottomNav";
import "./globals.css";

const inter = localFont({
  src: [
    { path: "./fonts/InterVariable.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/InterVariable-Italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-site",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AYANA — Ювелирные украшения",
  metadataBase: origin ? new URL(origin) : undefined,
  robots: origin
    ? {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, "max-image-preview": "large" },
      }
    : { index: false, follow: false },
  verification: origin
    ? {
        google: process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined,
        yandex: process.env.YANDEX_VERIFICATION?.trim() || undefined,
      }
    : undefined,
};

function identifier(name: string, value: string | undefined, pattern: RegExp) {
  const id = value?.trim() || "";
  if (id && !pattern.test(id)) throw new Error("Проверь " + name + " в .env.production");
  return id;
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={inter.variable} data-scroll-behavior="smooth">
      <body id="top">
        <div className="announcement" />
        <Header items={searchItems} />
        {children}
        <Footer />
        <MobileBottomNav />
        <Analytics
          origin={origin}
          ga={identifier("GA4_ID", process.env.GA4_ID, /^G-[A-Z0-9]{5,20}$/)}
          clarity={identifier("CLARITY_ID", process.env.CLARITY_ID, /^[a-z0-9]{5,30}$/i)}
        />
      </body>
    </html>
  );
}
