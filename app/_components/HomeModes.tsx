"use client";

import { useCallback, useEffect, useState } from "react";
import { useLang } from "./LangProvider";

/** 첫 화면에서 고르는 두 가지: 오늘의 도파민(음식) 또는 여행 룰렛 */
export type HomeMode = "dop" | "trip";

const KEY = "home-mode";

/**
 * 첫 화면에서 고른 룰렛. 같은 탭에서는 로그인하거나 새로고침해도 고른 화면이 유지된다.
 * null 이면 고르는 화면을 보여 준다.
 */
export function useHomeMode() {
  const [mode, setModeState] = useState<HomeMode | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved === "dop" || saved === "trip") setModeState(saved);
    } catch {
      // 저장소를 못 쓰면 매번 고르는 화면부터 시작한다.
    }
  }, []);

  const setMode = useCallback((next: HomeMode | null) => {
    setModeState(next);
    try {
      if (next) sessionStorage.setItem(KEY, next);
      else sessionStorage.removeItem(KEY);
    } catch {
      // 기억하지 못해도 화면은 바뀐다.
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return [mode, setMode] as const;
}

/** 도파민과 여행 룰렛 중 하나를 고르는 카드 두 장 */
export function ModePicker({ onPick }: { onPick: (mode: HomeMode) => void }) {
  const { t } = useLang();
  return (
    <section className="relative z-10 mx-4 mt-5 w-[calc(100%-2rem)] max-w-xl lg:max-w-3xl">
      <h2 className="text-center font-display text-2xl text-chalk drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
        {t("home.pick")}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onPick("dop")}
          className="group flex flex-col items-center rounded-[28px] border border-red-600/50 bg-zinc-950 px-5 py-7 text-center text-zinc-100 shadow-[0_0_60px_rgba(220,38,38,0.35)] transition hover:-translate-y-1 hover:border-red-500 sm:py-9"
        >
          <span className="text-5xl" aria-hidden>
            🔥
          </span>
          <span className="mt-3 font-display text-3xl">{t("home.pickDop")}</span>
          <span className="mt-2 text-sm leading-6 break-keep text-zinc-300">{t("home.pickDopDesc")}</span>
          <span className="mt-5 rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white transition group-hover:bg-red-500">
            {t("home.pickGo")}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onPick("trip")}
          className="group flex flex-col items-center rounded-[28px] border-[6px] border-[#0f2a20] bg-board px-5 py-7 text-center text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] transition hover:-translate-y-1 hover:border-bulb/60 sm:py-9"
        >
          <span className="text-5xl" aria-hidden>
            🗺️
          </span>
          <span className="mt-3 font-display text-3xl">{t("home.pickTrip")}</span>
          <span className="mt-2 text-sm leading-6 break-keep text-chalk/80">{t("home.pickTripDesc")}</span>
          <span className="mt-5 rounded-full bg-bulb px-5 py-2 text-sm font-bold text-night transition group-hover:brightness-110">
            {t("home.pickGo")}
          </span>
        </button>
      </div>
    </section>
  );
}

/** 고른 화면 위에 놓는 줄: 고르는 화면으로 돌아가기, 다른 룰렛으로 바꾸기 */
export function ModeBar({ mode, onMode }: { mode: HomeMode; onMode: (mode: HomeMode | null) => void }) {
  const { t } = useLang();
  const other: HomeMode = mode === "dop" ? "trip" : "dop";
  return (
    <div className="relative z-10 mx-4 mt-5 flex w-[calc(100%-2rem)] max-w-xl items-center justify-between gap-3 text-sm">
      <button
        type="button"
        onClick={() => onMode(null)}
        className="rounded-full bg-black/45 px-4 py-2 font-semibold text-chalk backdrop-blur transition hover:bg-black/65"
      >
        {t("home.back")}
      </button>
      <button
        type="button"
        onClick={() => onMode(other)}
        className="rounded-full bg-black/45 px-4 py-2 font-semibold text-bulb backdrop-blur transition hover:bg-black/65"
      >
        {t(other === "trip" ? "home.switchTrip" : "home.switchDop")}
      </button>
    </div>
  );
}
