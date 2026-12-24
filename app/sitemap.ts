import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { ORTE } from "@/lib/orte";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/kosten", "/haushaltsaufloesung", "/vermieter", ...ORTE.map((o) => `/entruempelung/${o.slug}`)].map((path) => ({ url: `${SITE_URL}${path || "/"}` }));
}
