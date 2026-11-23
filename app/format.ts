import { PRICE_RANGES, type PriceRange } from "./menus";
import type { Lang } from "./i18n";

export function won(n: number) {
  return n.toLocaleString("ko-KR");
}

/** 원화 금액을 언어에 맞게 쓴다. 9,000원 / ₩9,000 / 9,000ウォン / 9,000韩元 */
export function priceText(n: number, lang: Lang) {
  if (lang === "en") return `₩${won(n)}`;
  if (lang === "ja") return `${won(n)}ウォン`;
  if (lang === "zh") return `${won(n)}韩元`;
  return `${won(n)}원`;
}

export function rangeLabel(id: PriceRange, lang: Lang = "ko") {
  return (PRICE_RANGES.find((r) => r.id === id) ?? PRICE_RANGES[3]).label[lang];
}

/** 메뉴를 찾을 때 쓸 지도 주소. 한국어는 네이버 지도, 외국어는 구글 지도. 검색어는 한국어가 더 잘 찾힌다. */
export function mapSearchUrl(koreanQuery: string, lang: Lang) {
  const q = encodeURIComponent(koreanQuery);
  return lang === "ko"
    ? `https://map.naver.com/p/search/${q}`
    : `https://www.google.com/maps/search/?api=1&query=${q}`;
}
