"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SPIN_MS, Wheel, nextRotation } from "./Wheel";
import { useLang } from "./LangProvider";

const MAX_PEOPLE = 8;
const MAX_NAME = 10;

/** 친구들과 먹을 때 계산할 사람을 룰렛으로 정한다. 저장하지 않는 재미용이다. */
export function FriendsPay() {
  const { t } = useLang();
  const [names, setNames] = useState(["", ""]);
  // 돌리는 동안과 결과를 보여주는 동안은 돌릴 때의 이름으로 룰렛을 고정한다.
  const [spunWith, setSpunWith] = useState<string[] | null>(null);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const filled = useMemo(() => names.map((n) => n.trim()).filter(Boolean), [names]);
  const wheelNames = spunWith ?? filled;
  const slices = useMemo(() => wheelNames.map((label) => ({ label, starve: false })), [wheelNames]);

  function edit(i: number, value: string) {
    if (spinning) return;
    setNames((list) => list.map((n, j) => (j === i ? value.slice(0, MAX_NAME) : n)));
    setSpunWith(null);
    setWinner(null);
    setError(false);
  }

  function remove(i: number) {
    if (spinning || names.length <= 2) return;
    setNames((list) => list.filter((_, j) => j !== i));
    setSpunWith(null);
    setWinner(null);
  }

  function spin() {
    if (spinning) return;
    if (filled.length < 2) {
      setError(true);
      return;
    }
    const people = [...filled];
    const index = Math.floor(Math.random() * people.length);
    setSpunWith(people);
    setWinner(null);
    setSpinning(true);
    setRotation((r) => nextRotation(r, index, people.length));
    timers.current.push(
      setTimeout(() => {
        setWinner(people[index]);
        setSpinning(false);
      }, SPIN_MS + 150),
    );
  }

  return (
    <div className="mt-5 rounded-2xl border-2 border-dashed border-night/20 px-3 py-4">
      <p className="font-display text-2xl">{t("friends.title")}</p>
      <p className="mt-1 text-xs text-night/60 break-keep">{t("friends.desc")}</p>

      <ul className="mt-3 grid grid-cols-2 gap-2">
        {names.map((n, i) => (
          <li key={i} className="flex items-center gap-1">
            <input
              value={n}
              onChange={(e) => edit(i, e.target.value)}
              placeholder={t("friends.placeholder", { n: i + 1 })}
              aria-label={t("friends.placeholder", { n: i + 1 })}
              maxLength={MAX_NAME}
              disabled={spinning}
              className="min-w-0 flex-1 rounded-lg border border-night/20 bg-white px-2.5 py-2 text-sm outline-none focus:border-tarp"
            />
            {names.length > 2 && (
              <button
                type="button"
                onClick={() => remove(i)}
                disabled={spinning}
                aria-label={t("friends.remove", { name: n || t("friends.placeholder", { n: i + 1 }) })}
                className="shrink-0 rounded-md px-1.5 text-night/45 hover:text-night"
              >
                ✕
              </button>
            )}
          </li>
        ))}
      </ul>
      {names.length < MAX_PEOPLE && (
        <button
          type="button"
          onClick={() => setNames((list) => [...list, ""])}
          disabled={spinning}
          className="mt-2 text-sm font-semibold text-tarp underline-offset-4 hover:underline"
        >
          {t("friends.add")}
        </button>
      )}

      {wheelNames.length >= 2 && (
        <div className="mx-auto mt-4 max-w-[240px]">
          <Wheel slices={slices} rotation={rotation} pointerClassName="border-t-tarp" />
        </div>
      )}

      <p aria-live="polite" className="mt-3 min-h-7 font-hand text-2xl leading-tight text-night/85">
        {winner && t("friends.result", { name: winner })}
        {error && <span className="font-sans text-sm text-red-600">{t("friends.need")}</span>}
      </p>

      <button
        type="button"
        onClick={spin}
        disabled={spinning}
        className="mt-2 w-full rounded-xl bg-night px-4 py-2.5 font-semibold text-chalk transition hover:bg-night/85 disabled:opacity-60"
      >
        {spinning ? t("who.rolling") : winner ? t("friends.again") : t("friends.spin")}
      </button>
    </div>
  );
}
