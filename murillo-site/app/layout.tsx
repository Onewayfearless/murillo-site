import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getContent } from "@/lib/store";
import Motion from "@/components/Motion";
import "./globals.css";

const display = localFont({ src: "../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2", weight: "100 900", variable: "--font-display", display: "swap" });
const body = localFont({ src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-body", display: "swap" });
const serif = localFont({ src: [{ path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" }, { path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" }], variable: "--font-serif", display: "swap" });

const GOLD = "#b8924f";
const OLD_ORANGE = "#e2622b";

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

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  const saved = (c.theme.accent || "").toLowerCase();
  const accent = /^#[0-9a-f]{6}$/.test(saved) && saved !== OLD_ORANGE ? saved : GOLD;
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${serif.variable}`} style={{ "--accent": accent } as React.CSSProperties}>
      <body>
        <Motion />
        {children}
      </body>
    </html>
  );
}
