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
  title: "AYANA — Ювелирный магазин",
  description: "Казахстанский бренд арабского производства.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={inter.variable}>
      <body id="top">
        <div className="announcement" />
        <Header items={searchItems} />
        {children}
        <Footer />
        <MobileBottomNav />
      </body>
    </html>
  );
}
