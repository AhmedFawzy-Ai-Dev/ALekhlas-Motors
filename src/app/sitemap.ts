import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { motorcycles } from "@/data/motorcycles";

const BASE = "https://alekhlasmotors.eg";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/catalog", "/installments", "/privacy", "/terms"];
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const p of staticPaths) {
      entries.push({
        url: `${BASE}/${locale}${p}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: p === "" ? 1 : 0.8,
      });
    }
    for (const m of motorcycles) {
      entries.push({
        url: `${BASE}/${locale}/motorcycles/${m.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
