"use client";

import { REGIONS } from "../regions";
import { useLang } from "./LangProvider";

/**
 * 17개 시·도를 실제 위치와 비슷하게 늘어놓은 칸 지도. [열, 행] (0부터).
 * 서울·인천은 경기 안쪽, 대전·세종은 충청 가운데, 대구·울산·부산은 경상 쪽에 둔다.
 */
const TILE: Record<string, [number, number]> = {
  인천: [0, 0],
  서울: [1, 0],
  경기: [2, 0],
  강원: [3, 0],
  충남: [0, 1],
  세종: [1, 1],
  충북: [2, 1],
  경북: [3, 1],
  전북: [0, 2],
  대전: [1, 2],
  대구: [2, 2],
  울산: [3, 2],
  전남: [0, 3],
  광주: [1, 3],
  경남: [2, 3],
  부산: [3, 3],
  제주: [0, 5],
};

/** 인증샷을 올린 지역에 도장을 찍는 전국 지도 */
export function RegionStamps({ stamped }: { stamped: string[] }) {
  const { lang, t } = useLang();
  const done = new Set(stamped);
  const count = REGIONS.filter((r) => done.has(r.id)).length;
  const all = count === REGIONS.length;

  return (
    <section className="relative z-10 mx-4 mt-5 w-[calc(100%-2rem)] max-w-xl rounded-[28px] border-[6px] border-[#0f2a20] bg-board p-5 text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl">{t("stamps.title", { n: count, total: REGIONS.length })}</h2>
        {all && <span className="rounded-full bg-bulb px-3 py-1 text-sm font-bold text-night">{t("stamps.done")}</span>}
      </div>
      <p className="mt-1 text-sm text-chalk/75 break-keep">{t("stamps.desc")}</p>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/30" aria-hidden="true">
        <div className="h-full rounded-full bg-stool transition-all" style={{ width: `${(count / REGIONS.length) * 100}%` }} />
      </div>

      {/* 바다 위에 시·도 칸을 지도처럼 놓는다. 동해·서해·남해 표시는 방향을 알려 주는 장식이다. */}
      <div className="relative mx-auto mt-4 max-w-sm rounded-2xl bg-[#123528] p-3">
        <span aria-hidden="true" className="absolute right-1 top-1/3 text-[10px] text-chalk/35 [writing-mode:vertical-rl]">
          {t("stamps.eastSea")}
        </span>
        <span aria-hidden="true" className="absolute left-1 top-1/3 text-[10px] text-chalk/35 [writing-mode:vertical-rl]">
          {t("stamps.westSea")}
        </span>
        <ul
          className="mx-4 grid grid-cols-4 gap-1.5"
          style={{ gridTemplateRows: "repeat(6, minmax(0, auto))" }}
          aria-label={t("stamps.mapLabel")}
        >
          {REGIONS.map((r, i) => {
            const on = done.has(r.id);
            const [col, row] = TILE[r.id] ?? [0, 0];
            return (
              <li
                key={r.id}
                style={{ gridColumnStart: col + 1, gridRowStart: row + 1 }}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-center text-xs font-bold transition sm:text-sm ${
                  on
                    ? `bg-stool text-white shadow-md ${i % 2 ? "rotate-3" : "-rotate-3"}`
                    : "border-2 border-dashed border-chalk/25 bg-black/15 text-chalk/60"
                }`}
              >
                <span className="break-keep leading-tight">{r.short[lang]}</span>
                {on ? (
                  <span className="mt-0.5 text-[10px] font-semibold opacity-90">✔ {t("stamps.stamped")}</span>
                ) : (
                  <span className="sr-only">{t("stamps.notYet")}</span>
                )}
              </li>
            );
          })}
          <li
            aria-hidden="true"
            style={{ gridColumnStart: 2, gridColumnEnd: 5, gridRowStart: 5, gridRowEnd: 7 }}
            className="flex items-center justify-center text-[10px] text-chalk/35"
          >
            {t("stamps.southSea")}
          </li>
        </ul>
      </div>
      <p className="mt-3 text-center text-xs text-chalk/60 break-keep">
        {all ? t("stamps.doneHint") : t("stamps.nextHint", { n: REGIONS.length - count })}
      </p>
    </section>
  );
}
