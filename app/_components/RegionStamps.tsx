"use client";

import { REGIONS } from "../regions";
import { useLang } from "./LangProvider";

/** 인증샷을 올린 지역에 도장을 찍는 17개 시·도 도장판 */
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
      <p className="mt-1 text-sm text-chalk/70 break-keep">{t("stamps.desc")}</p>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/30" aria-hidden="true">
        <div className="h-full rounded-full bg-stool transition-all" style={{ width: `${(count / REGIONS.length) * 100}%` }} />
      </div>

      <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
        {REGIONS.map((r, i) => {
          const on = done.has(r.id);
          return (
            <li
              key={r.id}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-center text-sm font-bold transition ${
                on
                  ? `bg-stool text-white shadow-md ${i % 2 ? "rotate-3" : "-rotate-3"}`
                  : "border-2 border-dashed border-chalk/20 text-chalk/45"
              }`}
            >
              <span className="break-keep">{r.short[lang]}</span>
              {on && <span className="mt-0.5 text-[10px] font-semibold opacity-90">✔ {t("stamps.stamped")}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
