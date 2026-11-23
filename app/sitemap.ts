import type { MetadataRoute } from "next";
import { GUIDES } from "./guides";
import { SITE_URL } from "./site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, changeFrequency: "hourly" | "daily" | "weekly" | "monthly", priority: number) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    page("", "daily", 1),
    page("/guide", "weekly", 0.9),
    ...GUIDES.map((g) => ({
      url: `${SITE_URL}/guide/${g.slug}`,
      lastModified: new Date(g.date),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    page("/menus", "weekly", 0.8),
    page("/regions", "weekly", 0.7),
    page("/board", "hourly", 0.7),
    page("/about", "monthly", 0.5),
    page("/contact", "monthly", 0.4),
    page("/privacy", "monthly", 0.3),
    page("/terms", "monthly", 0.3),
  ];
}
