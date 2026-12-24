import type { MetadataRoute } from "next";
import { OPEN, SITE_URL } from "@/lib/site";

// The draft stays out of search results through the noindex tag, which crawlers must be able to read.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/verwaltung", "/d/", "/api/"] }, ...(OPEN && { sitemap: `${SITE_URL}/sitemap.xml` }) };
}
