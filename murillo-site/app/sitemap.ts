import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://murillorenovationllc.com";
  return ["", "/portfolio", "/book"].map((p) => ({ url: base + p, changeFrequency: "weekly" as const, priority: p ? 0.8 : 1 }));
}
