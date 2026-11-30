export const SITE_NAME = "랜덤 맛 여행";
export const SITE_DESCRIPTION = "룰렛이 고른 지역의 대표 음식을 먹고 인증하는 랜덤 맛 여행";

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
