"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIES, COMMENTS, MENUS, STARVE_CHANCE, type Category, type Menu } from "./menus";

type Result = { kind: "menu"; menu: Menu; comment: string } | { kind: "starve" };

const STARVE_LABEL = "굶는다";

function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export default function Home() {
  const [filter, setFilter] = useState<Category | "전체">("전체");
  const [result, setResult] = useState<Result | null>(null);
  const [rolling, setRolling] = useState(false);
  const [rollingText, setRollingText] = useState("");
  const lastName = useRef<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pool = filter === "전체" ? MENUS : MENUS.filter((m) => m.category === filter);

  function decide(): Result {
    if (Math.random() < STARVE_CHANCE) return { kind: "starve" };
    const candidates = pool.length > 1 ? pool.filter((m) => m.name !== lastName.current) : pool;
    return { kind: "menu", menu: pickRandom(candidates), comment: pickRandom(COMMENTS) };
  }

  function roll() {
    if (rolling) return;
    setRolling(true);
    setResult(null);

    const final = decide();
    const steps = 14;
    let delay = 0;
    for (let i = 0; i < steps; i++) {
      delay += 40 + i * 8;
      timers.current.push(
        setTimeout(() => {
          const showStarve = Math.random() < 0.08;
          setRollingText(showStarve ? STARVE_LABEL : pickRandom(pool).name);
        }, delay),
      );
    }
    timers.current.push(
      setTimeout(() => {
        setResult(final);
        setRolling(false);
        lastName.current = final.kind === "menu" ? final.menu.name : STARVE_LABEL;
        timers.current = [];
      }, delay + 120),
    );
  }

  const starving = result?.kind === "starve";

  return (
    <main
      className={`flex min-h-screen items-center justify-center p-4 transition-colors duration-500 sm:p-6 ${
        starving ? "bg-zinc-800" : "bg-[#f3efe9]"
      }`}
    >
      <section
        className={`w-full max-w-xl rounded-[32px] border p-6 text-center shadow-[0_30px_80px_rgba(0,0,0,0.12)] backdrop-blur-sm transition-colors duration-500 sm:p-10 ${
          starving ? "border-white/10 bg-zinc-900/80 text-zinc-100" : "border-black/5 bg-white/80 text-zinc-900"
        }`}
      >
        <p className={`text-xs font-medium uppercase tracking-[0.28em] ${starving ? "text-zinc-500" : "text-zinc-500"}`}>
          today&apos;s dinner
        </p>
        <h1 className="mt-3 text-2xl font-bold leading-snug break-keep sm:text-3xl">
          오늘도 수고한 당신을 위한 저녁 메뉴
        </h1>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {(["전체", ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              disabled={rolling}
              onClick={() => setFilter(c)}
              className={`rounded-full px-3 py-1.5 text-sm transition disabled:opacity-50 ${
                filter === c
                  ? starving
                    ? "bg-zinc-100 text-zinc-900"
                    : "bg-zinc-900 text-white"
                  : starving
                    ? "bg-white/10 text-zinc-300 hover:bg-white/20"
                    : "bg-black/5 text-zinc-700 hover:bg-black/10"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div
          className={`mt-8 flex min-h-[200px] flex-col items-center justify-center rounded-3xl px-4 py-8 ${
            starving ? "bg-black/30" : "bg-[#f8f5f0]"
          }`}
          aria-live="polite"
        >
          {rolling && <p className="animate-pulse text-3xl font-bold text-zinc-400 sm:text-4xl">{rollingText}</p>}

          {!rolling && !result && (
            <p className="text-zinc-500">아래 버튼을 눌러 오늘 저녁을 정해보세요.</p>
          )}

          {!rolling && result?.kind === "menu" && (
            <div className="menu-pop">
              <div className="text-6xl">{result.menu.emoji}</div>
              <span className="mt-4 inline-block rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
                {result.menu.category}
              </span>
              <p className="mt-3 text-4xl font-extrabold break-keep sm:text-5xl">{result.menu.name}</p>
              <p className="mt-3 text-sm text-zinc-600">{result.comment}</p>
              <a
                href={`https://map.naver.com/p/search/${encodeURIComponent(result.menu.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
              >
                근처 {result.menu.name} 맛집 찾기
              </a>
            </div>
          )}

          {!rolling && result?.kind === "starve" && (
            <div className="menu-pop">
              <div className="text-6xl">💧</div>
              <span className="mt-4 inline-block rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-900">
                특별 당첨
              </span>
              <p className="mt-3 text-4xl font-extrabold sm:text-5xl">{STARVE_LABEL}</p>
              <p className="mt-3 text-sm text-zinc-400">오늘은 공복의 날… 물 한 잔 드세요.</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={roll}
          disabled={rolling}
          className={`mt-8 w-full rounded-full px-6 py-4 text-lg font-semibold transition disabled:opacity-60 ${
            starving ? "bg-zinc-100 text-zinc-900 hover:bg-white" : "bg-zinc-900 text-white hover:bg-zinc-700"
          }`}
        >
          {rolling ? "고르는 중..." : result ? "다시 뽑기" : "저녁 메뉴 뽑기"}
        </button>

        <p className="mt-4 text-xs text-zinc-500">
          {filter === "전체" ? "전체" : filter} 메뉴 {pool.length}개 + 굶는다 1개 중에서 골라요
        </p>
      </section>
    </main>
  );
}
