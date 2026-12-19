import type { MetadataRoute } from "next";

const BASE = "https://alekhlasmotors.eg";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/en/admin", "/ar/admin"],
    },
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}
