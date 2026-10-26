export const SITE_NAME = "오늘 저녁 뭐 먹지";
export const SITE_DESCRIPTION = "오늘도 수고한 당신을 위한 랜덤 저녁 메뉴 추천";

/**
 * 사이트의 공개 주소. 배포할 때 NEXT_PUBLIC_SITE_URL에 실제 도메인을 넣는다.
 * 값이 없으면 Vercel 운영 주소, 그것도 없으면 로컬 주소를 쓴다.
 */
function resolveSiteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl();
