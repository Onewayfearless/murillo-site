import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight, Instrument_Serif } from "next/font/google";
import { getContent } from "@/lib/store";
import Motion from "@/components/Motion";
import "./globals.css";

const display = Inter_Tight({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic", "normal"], variable: "--font-serif", display: "swap" });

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
