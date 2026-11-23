import { findMenu } from "../menus";
import { findRegionFood } from "../regions";
import type { L10n } from "../i18n";

export type SharedPick = {
  emoji: string;
  label: L10n;
  /** 지역 음식이면 지역 이름 */
  region: L10n | null;
  daily: boolean;
};

type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 60) : "");

/** 공유 주소의 값으로 음식을 찾는다. r·f 는 지역 음식, m 은 일반 메뉴, d=1 은 오늘의 도파민. 없는 음식이면 null. */
export function resolveShared(params: Params): SharedPick | null {
  const daily = one(params.d) === "1";
  const rf = findRegionFood(one(params.r), one(params.f));
  if (rf) return { emoji: rf.food.emoji, label: rf.food.name, region: rf.region.name, daily };
  const menu = findMenu(one(params.m));
  if (menu) return { emoji: menu.emoji, label: menu.label, region: null, daily: false };
  return null;
}

/** 같은 값으로 공유 주소의 검색 문자열을 다시 만든다. 미리보기 이미지 주소에 쓴다. */
export function shareQuery(params: Params) {
  const sp = new URLSearchParams();
  for (const k of ["r", "f", "m", "d"]) {
    const v = one(params[k]);
    if (v) sp.set(k, v);
  }
  return sp.toString();
}
