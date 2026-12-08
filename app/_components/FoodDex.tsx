"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { L10n } from "../i18n";
import { REGIONS, regionHref } from "../regions";
import { useLang } from "./LangProvider";

/**
 * 먹어본 지역 음식 도감. 로그인과 상관없이 이 브라우저에 "지역|음식" 목록으로 둔다.
 * 도파민 결과에서 "먹어봤어요"를 누르거나 도감 화면에서 직접 체크한다.
 */
const KEY = "food-dex";
const EVENT = "food-dex-change";
const EMPTY: string[] = [];

let cache: { raw: string | null; value: string[] } | null = null;

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (cache && cache.raw === raw) return cache.value;
  let value = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    value = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string" && x.length < 80).slice(0, 1000) : EMPTY;
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(next: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장이 막힌 브라우저면 이번 화면에서만 못 쓴다.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

const keyOf = (regionId: string, foodKo: string) => `${regionId}|${foodKo}`;

export function useDex() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toggleEaten(regionId: string, foodKo: string) {
  const k = keyOf(regionId, foodKo);
  const now = read();
  write(now.includes(k) ? now.filter((x) => x !== k) : [k, ...now]);
}

const L = {
  eaten: { ko: "✅ 먹어봤어요 · 도감에 체크됨", en: "✅ Tried it · in your log", ja: "✅ 食べた・図鑑にチェック済み", zh: "✅ 吃过了 · 已记入图鉴" },
  markEaten: { ko: "📒 먹어봤어요 (도감에 체크)", en: "📒 I've tried this (add to log)", ja: "📒 食べたことある（図鑑にチェック）", zh: "📒 我吃过（记入图鉴）" },
  open: { ko: "도감 보기 →", en: "Open log →", ja: "図鑑を見る →", zh: "查看图鉴 →" },
  total: { ko: "전국 {all}가지 중 {n}가지 먹어봤어요", en: "You've tried {n} of {all} dishes", ja: "全国{all}品のうち{n}品食べました", zh: "全国{all}道中吃过{n}道" },
  hint: {
    ko: "먹어본 음식을 눌러 체크하세요. 이 브라우저에만 저장돼요. 지역을 다 채우면 🏅 도장을 받아요.",
    en: "Tap dishes you've eaten. Saved only in this browser. Fill a region to earn 🏅.",
    ja: "食べたものを押してチェック。このブラウザだけに保存されます。地域を全部埋めると🏅。",
    zh: "点击吃过的美食打勾，只保存在此浏览器。集满一个地区可获得🏅。",
  },
  guide: { ko: "지역 맛집 안내", en: "Region guide", ja: "地域ガイド", zh: "地区指南" },
} satisfies Record<string, L10n>;

/** 도파민 결과 밑의 "먹어봤어요" 버튼 */
export function DexButton({ regionId, foodKo }: { regionId: string; foodKo: string }) {
  const { lang } = useLang();
  const dex = useDex();
  const on = dex.includes(keyOf(regionId, foodKo));
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm">
      <button
        type="button"
        onClick={() => toggleEaten(regionId, foodKo)}
        aria-pressed={on}
        className={`rounded-full px-4 py-2 font-semibold transition ${on ? "bg-emerald-600 text-white" : "bg-white/10 hover:bg-white/20"}`}
      >
        {on ? L.eaten[lang] : L.markEaten[lang]}
      </button>
      <Link href="/dex" className="text-chalk/70 underline underline-offset-4">
        {L.open[lang]}
      </Link>
    </div>
  );
}

/** 지역별 도장판 */
export function FoodDex() {
  const { lang } = useLang();
  const dex = useDex();
  const all = REGIONS.reduce((n, r) => n + r.foods.length, 0);
  const eaten = REGIONS.reduce((n, r) => n + r.foods.filter((f) => dex.includes(keyOf(r.id, f.name.ko))).length, 0);

  return (
    <>
      <p className="mt-2 text-sm leading-6 break-keep text-chalk/70">{L.hint[lang]}</p>
      <div className="mt-4 rounded-2xl bg-black/25 p-4">
        <p className="font-display text-xl">{L.total[lang].replace("{all}", String(all)).replace("{n}", String(eaten))}</p>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-bulb transition-all" style={{ width: `${all ? (eaten / all) * 100 : 0}%` }} />
        </div>
      </div>

      {REGIONS.map((r) => {
        const done = r.foods.filter((f) => dex.includes(keyOf(r.id, f.name.ko))).length;
        const full = done === r.foods.length && done > 0;
        return (
          <section key={r.id} className={`mt-4 rounded-2xl p-3 text-left sm:p-4 ${full ? "bg-bulb/15 ring-2 ring-bulb/60" : "bg-black/20"}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl">
                {full && "🏅 "}
                {r.name[lang]}{" "}
                <span className="text-sm text-chalk/60">
                  {done}/{r.foods.length}
                </span>
              </h3>
              <Link href={regionHref(r.id)} className="text-xs text-chalk/60 underline underline-offset-4">
                {L.guide[lang]}
              </Link>
            </div>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {r.foods.map((f) => {
                const on = dex.includes(keyOf(r.id, f.name.ko));
                return (
                  <li key={f.name.ko}>
                    <button
                      type="button"
                      onClick={() => toggleEaten(r.id, f.name.ko)}
                      aria-pressed={on}
                      className={`rounded-full px-3 py-1.5 text-sm transition ${on ? "bg-bulb font-bold text-night" : "bg-white/10 text-chalk/80 hover:bg-white/20"}`}
                    >
                      {on ? "✅" : f.emoji} {f.name[lang]}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
