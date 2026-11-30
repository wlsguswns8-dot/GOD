import { COMMENTS, MENUS } from "../menus";
import { won } from "../format";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../site";

// 날짜가 바뀌면 새 추천이 올라가도록 한 시간마다 다시 만든다.
export const revalidate = 3600;

const DAYS = 14;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DINNER_MENUS = MENUS.filter((m) => m.situations.includes("저녁"));

function escapeXml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 같은 날짜에는 항상 같은 값이 나오는 간단한 해시. 피드를 다시 만들어도 그날 추천이 바뀌지 않게 한다. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function dailyItem(daysAgo: number, now: number) {
  // 한국 시간 기준 날짜를 구한다.
  const kst = new Date(now + KST_OFFSET_MS - daysAgo * 86_400_000);
  const y = kst.getUTCFullYear();
  const m = kst.getUTCMonth() + 1;
  const d = kst.getUTCDate();
  const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const h = hash(key);
  const menu = DINNER_MENUS[h % DINNER_MENUS.length];
  const comment = COMMENTS[(h >>> 8) % COMMENTS.length].ko;
  // 그날 한국 시간 0시에 올라간 것으로 표시한다.
  const pubDate = new Date(Date.UTC(y, m - 1, d) - KST_OFFSET_MS);

  return `    <item>
      <title>${escapeXml(`${m}월 ${d}일 오늘의 저녁: ${menu.name}`)}</title>
      <link>${escapeXml(SITE_URL)}</link>
      <guid isPermaLink="false">dinner-${key}</guid>
      <pubDate>${pubDate.toUTCString()}</pubDate>
      <category>${escapeXml(menu.category)}</category>
      <description>${escapeXml(
        `${menu.emoji} ${menu.category} · 예상 가격 약 ${won(menu.price)}원 (1인 기준). ${comment} 다른 메뉴가 끌린다면 사이트에서 룰렛을 돌려보세요.`,
      )}</description>
    </item>`;
}

export function GET() {
  const now = Date.now();
  const items = Array.from({ length: DAYS }, (_, i) => dailyItem(i, now)).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(`${SITE_DESCRIPTION}. 다녀온 사람들의 인증 글을 모아 보여드려요.`)}</description>
    <language>ko-KR</language>
    <lastBuildDate>${new Date(now).toUTCString()}</lastBuildDate>
    <ttl>60</ttl>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
