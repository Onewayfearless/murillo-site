import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import { getContent } from "@/lib/store";
import "./globals.css";

const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  const img = c.photos.find((p) => p.hero || p.featured)?.url;
  return {
    metadataBase: new URL("https://murillorenovationllc.com"),
    title: c.seo.title,
    description: c.seo.description,
    openGraph: {
      title: c.seo.title,
      description: c.seo.description,
      type: "website",
      images: img ? [{ url: img }] : undefined,
    },
  };
}

export const viewport: Viewport = { themeColor: "#0d0c0b" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  const accent = /^#[0-9a-fA-F]{6}$/.test(c.theme.accent) ? c.theme.accent : "#e2622b";
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} style={{ "--accent": accent } as React.CSSProperties}>
      <body>{children}</body>
    </html>
  );
}
