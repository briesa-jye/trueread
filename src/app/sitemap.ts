import type { MetadataRoute } from "next";
import { GUIDES, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/proposals", "/property", "/weather", "/custom", "/law", "/guides", "/about", "/privacy", "/terms"];
  return [...pages, ...GUIDES.map((g) => `/guides/${g.slug}`)].map((p) => ({ url: `${SITE_URL}${p}` }));
}
