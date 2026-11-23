"use client";

import { useEffect, useRef, useState } from "react";
import type { MessageKey } from "../i18n";
import { useLang } from "./LangProvider";

const OPTIONS: { key: MessageKey; emoji: string; done: MessageKey }[] = [
  { key: "who.man", emoji: "🙋‍♂️", done: "who.manPays" },
  { key: "who.woman", emoji: "🙋‍♀️", done: "who.womanPays" },
  { key: "who.dutch", emoji: "🤝", done: "who.dutchPays" },
];

/** 불빛이 칸을 옮겨 다니는 간격. 뒤로 갈수록 느려져 멈추는 느낌을 준다. */
const STEPS = [70, 70, 70, 80, 80, 90, 100, 115, 130, 150, 175, 205, 240, 280];

/** 데이트 메뉴가 나왔을 때 계산할 사람을 무작위로 정한다. 서버에 저장하지 않는 재미용이다. */
export function WhoPays() {
  const { t } = useLang();
  const [lit, setLit] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  function roll() {
    if (rolling) return;
    setRolling(true);
    setPicked(null);
    const winner = Math.floor(Math.random() * OPTIONS.length);
    // 마지막 칸이 winner 가 되도록 시작 칸을 거꾸로 맞춘다.
    const start = (winner - (STEPS.length - 1) + OPTIONS.length * STEPS.length) % OPTIONS.length;
    let at = 0;
    STEPS.forEach((ms, i) => {
      at += ms;
      timers.current.push(setTimeout(() => setLit((start + i) % OPTIONS.length), at));
    });
    timers.current.push(
      setTimeout(() => {
        setPicked(winner);
        setRolling(false);
      }, at + 200),
    );
  }

  return (
    <div className="mt-5 rounded-2xl border-2 border-dashed border-night/20 px-3 py-4">
      <p className="font-display text-2xl">💸 {t("who.title")}</p>
      <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("who.title")}>
        {OPTIONS.map((o, i) => {
          const on = lit === i;
          const win = picked === i;
          return (
            <div
              key={o.key}
              role="radio"
              aria-checked={win}
              className={`rounded-xl px-1 py-3 text-center transition ${
                win
                  ? "scale-105 bg-tarp text-white shadow-lg"
                  : on
                    ? "bg-bulb text-night"
                    : "bg-night/5 text-night/70"
              }`}
            >
              <div className="text-2xl" aria-hidden="true">
                {o.emoji}
              </div>
              <div className="mt-1 text-sm font-bold break-keep">{t(o.key)}</div>
            </div>
          );
        })}
      </div>

      <p aria-live="polite" className="mt-3 min-h-7 font-hand text-2xl leading-tight text-night/85">
        {picked !== null && t(OPTIONS[picked].done)}
      </p>

      <button
        type="button"
        onClick={roll}
        disabled={rolling}
        className="mt-2 w-full rounded-xl bg-night px-4 py-2.5 font-semibold text-chalk transition hover:bg-night/85 disabled:opacity-60"
      >
        {rolling ? t("who.rolling") : picked === null ? t("who.spin") : t("who.again")}
      </button>
    </div>
  );
}
