"use client";

import { useCallback, useEffect, useState } from "react";
import type { MessageKey } from "../i18n";
import { useLang } from "./LangProvider";

/**
 * 첫 화면에서 고르는 룰렛: 오늘의 도파민, 여행 룰렛,
 * 그리고 로그인한 회원만 쓰는 메뉴 룰렛(상황·가격대를 골라 음식 뽑기)
 */
export type HomeMode = "dop" | "trip" | "menu";

const KEY = "home-mode";

/**
 * 첫 화면에서 고른 룰렛. 같은 탭에서는 로그인하거나 새로고침해도 고른 화면이 유지된다.
 * null 이면 고르는 화면을 보여 준다. withMenu 가 아니면 메뉴 룰렛은 고를 수 없다.
 */
export function useHomeMode(withMenu = false) {
  const [mode, setModeState] = useState<HomeMode | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved === "dop" || saved === "trip" || (withMenu && saved === "menu")) setModeState(saved);
    } catch {
      // 저장소를 못 쓰면 매번 고르는 화면부터 시작한다.
    }
  }, [withMenu]);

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

type Card = {
  id: HomeMode;
  emoji: string;
  title: MessageKey;
  desc: MessageKey;
  switchTo: MessageKey;
  box: string;
  text: string;
  go: string;
};

const CARDS: Card[] = [
  {
    id: "dop",
    emoji: "🔥",
    title: "home.pickDop",
    desc: "home.pickDopDesc",
    switchTo: "home.switchDop",
    box: "border border-red-600/50 bg-zinc-950 text-zinc-100 shadow-[0_0_60px_rgba(220,38,38,0.35)] hover:border-red-500",
    text: "text-zinc-300",
    go: "bg-red-600 text-white group-hover:bg-red-500",
  },
  {
    id: "menu",
    emoji: "🍽️",
    title: "home.pickMenu",
    desc: "home.pickMenuDesc",
    switchTo: "home.switchMenu",
    box: "border-[6px] border-[#3a2a12] bg-[#2b1f0e] text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] hover:border-stool/70",
    text: "text-chalk/80",
    go: "bg-stool text-white group-hover:brightness-110",
  },
  {
    id: "trip",
    emoji: "🗺️",
    title: "home.pickTrip",
    desc: "home.pickTripDesc",
    switchTo: "home.switchTrip",
    box: "border-[6px] border-[#0f2a20] bg-board text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] hover:border-bulb/60",
    text: "text-chalk/80",
    go: "bg-bulb text-night group-hover:brightness-110",
  },
];

function cardsFor(withMenu: boolean) {
  return CARDS.filter((c) => withMenu || c.id !== "menu");
}

/** 룰렛을 고르는 카드들. 로그인 전에는 도파민과 여행 두 장, 로그인하면 메뉴 룰렛까지 세 장 */
export function ModePicker({ onPick, withMenu = false }: { onPick: (mode: HomeMode) => void; withMenu?: boolean }) {
  const { t } = useLang();
  const cards = cardsFor(withMenu);
  return (
    <section className="relative z-10 mx-4 mt-5 w-[calc(100%-2rem)] max-w-xl lg:max-w-4xl">
      <h2 className="text-center font-display text-2xl text-chalk drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
        {t("home.pick")}
      </h2>
      <div className={`mt-4 grid gap-4 ${cards.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2"}`}>
        {cards.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onPick(c.id)}
            className={`group flex flex-col items-center rounded-[28px] px-5 py-7 text-center transition hover:-translate-y-1 sm:py-9 ${c.box}`}
          >
            <span className="text-5xl" aria-hidden>
              {c.emoji}
            </span>
            <span className="mt-3 font-display text-3xl">{t(c.title)}</span>
            <span className={`mt-2 text-sm leading-6 break-keep ${c.text}`}>{t(c.desc)}</span>
            <span className="mt-auto pt-5">
              <span className={`inline-block rounded-full px-5 py-2 text-sm font-bold transition ${c.go}`}>
                {t("home.pickGo")}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** 고른 화면 위에 놓는 줄: 고르는 화면으로 돌아가기, 다른 룰렛으로 바꾸기 */
export function ModeBar({
  mode,
  onMode,
  withMenu = false,
}: {
  mode: HomeMode;
  onMode: (mode: HomeMode | null) => void;
  withMenu?: boolean;
}) {
  const { t } = useLang();
  const others = cardsFor(withMenu).filter((c) => c.id !== mode);
  const pill = "rounded-full bg-black/45 px-4 py-2 font-semibold backdrop-blur transition hover:bg-black/65";
  return (
    <div className="relative z-10 mx-4 mt-5 flex w-[calc(100%-2rem)] max-w-xl flex-wrap items-center justify-between gap-2 text-sm">
      <button type="button" onClick={() => onMode(null)} className={`${pill} text-chalk`}>
        {t("home.back")}
      </button>
      <div className="flex flex-wrap justify-end gap-2">
        {others.map((c) => (
          <button key={c.id} type="button" onClick={() => onMode(c.id)} className={`${pill} text-bulb`}>
            {t(c.switchTo)}
          </button>
        ))}
      </div>
    </div>
  );
}
