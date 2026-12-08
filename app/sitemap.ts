import type { MetadataRoute } from "next";
import { GUIDES } from "./guides";
import { REGIONS } from "./regions";
import { REGION_GUIDES_UPDATED } from "./region-guides";
import { SITE_URL } from "./site";
import { boardIndexable } from "./_lib/board-data";
import { tripBoardIndexable } from "./_lib/trip-board";

// 게시판을 넣을지는 글 수로 정하니 한 시간마다 다시 만든다.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const page = (path: string, changeFrequency: "hourly" | "daily" | "weekly" | "monthly", priority: number) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  // 글이 적은 게시판은 noindex 로 두므로 사이트맵에서도 뺀다.
  const [withBoard, withTripBoard] = await Promise.all([boardIndexable(), tripBoardIndexable()]);

  return [
    page("", "daily", 1),
    page("/guide", "weekly", 0.9),
    ...GUIDES.map((g) => ({
      url: `${SITE_URL}/guide/${g.slug}`,
      lastModified: new Date(g.updated ?? g.date),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    page("/trip", "weekly", 0.9),
    ...(withTripBoard ? [page("/trip/board", "daily", 0.7)] : []),
    page("/regions", "weekly", 0.8),
    page("/trip/cost", "monthly", 0.5),
    page("/popular", "daily", 0.7),
    page("/dex", "monthly", 0.5),
    ...REGIONS.map((r) => ({
      url: `${SITE_URL}/regions/${r.slug}`,
      lastModified: new Date(REGION_GUIDES_UPDATED),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    page("/menus", "weekly", 0.6),
    ...(withBoard ? [page("/board", "hourly", 0.7)] : []),
    page("/about", "monthly", 0.5),
    page("/contact", "monthly", 0.4),
    page("/privacy", "monthly", 0.3),
    page("/terms", "monthly", 0.3),
  ];
}
