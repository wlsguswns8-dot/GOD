import { MENUS, findMenu } from "./menus";
import { REGIONS } from "./regions";
import type { L10n, Lang } from "./i18n";

/* 인증 게시판 규칙. 화면과 서버가 같은 값으로 검사하도록 여기 한곳에 둔다. */

export const STORE_MAX = 40;
export const CONTENT_MAX = 500;
export const COMMENT_MAX = 300;
export const PAGE_SIZE = 12;
/** 서로 다른 회원 이만큼이 신고하면 글을 자동으로 숨기고 관리자가 확인한다. */
export const REPORT_HIDE_AT = 3;

/** 사진은 브라우저에서 줄여서 올린다. 서버는 이 크기를 넘으면 거절한다. */
export const PHOTO_MAX_SIDE = 900;
export const THUMB_SIDE = 360;
export const PHOTO_MAX_BYTES = 600_000;
export const THUMB_MAX_BYTES = 150_000;

/** 룰렛이 고른 음식. 인증하거나 넘기기 전까지 다음 룰렛을 막는다. */
export type Mission = {
  id: number;
  source: "roulette" | "dopamine";
  /** 한국어 메뉴 이름 (도파민 모드는 지역 음식 이름) */
  menuName: string;
  /** 도파민 모드에서 뽑힌 지역 id. 일반 룰렛은 null */
  region: string | null;
};

const FALLBACK_EMOJI = "🍽️";

/** 저장된 한국어 음식 이름을 언어별 이름과 이모지로 바꾼다. 도파민 음식이면 지역 음식 목록에서 찾는다. */
export function foodInfo(menuName: string, region: string | null): { label: L10n; emoji: string } {
  if (region) {
    const food = REGIONS.find((r) => r.id === region)?.foods.find((f) => f.name.ko === menuName);
    if (food) return { label: food.name, emoji: food.emoji };
  }
  const menu = findMenu(menuName);
  if (menu) return { label: menu.label, emoji: menu.emoji };
  return { label: { ko: menuName, en: menuName, ja: menuName, zh: menuName }, emoji: FALLBACK_EMOJI };
}

export function regionLabel(id: string, lang: Lang) {
  return REGIONS.find((r) => r.id === id)?.short[lang] ?? id;
}

export function isRegionId(id: string) {
  return REGIONS.some((r) => r.id === id);
}

/**
 * 검색어가 어느 언어로 들어와도 찾을 수 있게, 이름에 검색어가 들어간 메뉴·지역 음식의 한국어 이름과
 * 지역 id 를 모은다. 게시글에는 한국어 이름과 지역 id 만 저장돼 있기 때문이다.
 */
export function searchKeys(query: string) {
  const q = query.trim().toLowerCase();
  const hit = (l: L10n) => Object.values(l).some((v) => v.toLowerCase().includes(q));
  const names = new Set<string>();
  for (const m of MENUS) if (hit(m.label)) names.add(m.name);
  for (const r of REGIONS) for (const f of r.foods) if (hit(f.name)) names.add(f.name.ko);
  const regions = REGIONS.filter((r) => hit(r.short) || hit(r.name)).map((r) => r.id);
  return { names: [...names], regions };
}
