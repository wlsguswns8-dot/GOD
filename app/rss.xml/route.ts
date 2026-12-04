import { GUIDES } from "../guides";
import { REGIONS } from "../regions";
import { REGION_GUIDES, REGION_GUIDES_UPDATED } from "../region-guides";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../site";

// 글은 배포할 때만 바뀌지만, 혹시 몰라 하루에 한 번 다시 만든다.
export const revalidate = 86400;

/** 한국 시간 0시 기준 날짜(YYYY-MM-DD)를 RSS 날짜 형식으로 */
function rssDate(day: string) {
  return new Date(`${day}T00:00:00+09:00`).toUTCString();
}

function escapeXml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

type Item = { title: string; path: string; day: string; category: string; description: string };

/** 음식 가이드 글과 지역 대표 음식 소개 글. 새로 고친 글이 위로 오게 한다. */
function items(): Item[] {
  const guides: Item[] = GUIDES.map((g) => ({
    title: g.title,
    path: `/guide/${g.slug}`,
    day: g.updated ?? g.date,
    category: "음식 가이드",
    description: g.description,
  }));
  const regions: Item[] = REGIONS.map((r) => ({
    title: `${r.name.ko} 대표 음식 ${r.foods.length}가지`,
    path: `/regions/${r.slug}`,
    day: REGION_GUIDES_UPDATED,
    category: "지역 대표 음식",
    description: REGION_GUIDES[r.id]?.intro[0] ?? r.foods.map((f) => f.name.ko).join(", "),
  }));
  return [...guides, ...regions].sort((a, b) => b.day.localeCompare(a.day));
}

export function GET() {
  const list = items();
  const body = list
    .map(
      (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${escapeXml(`${SITE_URL}${it.path}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${SITE_URL}${it.path}`)}</guid>
      <pubDate>${rssDate(it.day)}</pubDate>
      <category>${escapeXml(it.category)}</category>
      <description>${escapeXml(it.description)}</description>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(`${SITE_DESCRIPTION}. 메뉴 고르는 요령과 지역 대표 음식 이야기를 전해 드려요.`)}</description>
    <language>ko-KR</language>
    <lastBuildDate>${rssDate(list[0]?.day ?? REGION_GUIDES_UPDATED)}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
${body}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
