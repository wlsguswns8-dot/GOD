"use client";

import { useState, useSyncExternalStore } from "react";
import { AVOID_GROUPS, MAX_AVOID_FOODS, NO_AVOID, avoidCount, cleanAvoid, type Avoid } from "../food-filter";
import { menuLabel } from "../menus";
import { REGIONS } from "../regions";
import { useLang } from "./LangProvider";

/** 못 먹는 음식 설정은 로그인과 상관없이 이 브라우저에 둔다. */
const KEY = "food-avoid";
const EVENT = "food-avoid-change";

let cache: { raw: string | null; value: Avoid } | null = null;

function read(): Avoid {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return NO_AVOID;
  }
  if (cache && cache.raw === raw) return cache.value;
  let value = NO_AVOID;
  try {
    value = raw ? cleanAvoid(JSON.parse(raw)) : NO_AVOID;
  } catch {
    value = NO_AVOID;
  }
  cache = { raw, value };
  return value;
}

function write(next: Avoid) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cleanAvoid(next)));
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

/** 지금 빼기로 한 음식. 서버에서 그릴 때는 아무것도 빼지 않는다. */
export function useAvoid() {
  return useSyncExternalStore(subscribe, read, () => NO_AVOID);
}

function addFood(name: string) {
  const now = read();
  if (now.foods.includes(name)) return;
  write({ ...now, foods: [name, ...now.foods].slice(0, MAX_AVOID_FOODS) });
}

function removeFood(name: string) {
  const now = read();
  write({ ...now, foods: now.foods.filter((f) => f !== name) });
}

function toggleGroup(id: string) {
  const now = read();
  write({ ...now, groups: now.groups.includes(id) ? now.groups.filter((g) => g !== id) : [...now.groups, id] });
}

/** 저장된 한국어 이름을 지금 언어로. 메뉴 목록에 없으면 지역 음식에서 찾는다. */
function foodLabel(name: string, lang: Parameters<typeof menuLabel>[1]) {
  const menu = menuLabel(name, lang);
  if (menu !== name) return menu;
  for (const r of REGIONS) {
    const f = r.foods.find((x) => x.name.ko === name);
    if (f) return f.name[lang];
  }
  return name;
}

/**
 * "🚫 못 먹는 음식 빼기" 버튼과 펼쳐지는 설정판.
 * tone 은 바탕색에 맞춘 글자색이다(도파민은 검은 바탕, 메뉴·여행 룰렛은 칠판 바탕).
 */
export function AvoidPanel({ tone = "board" }: { tone?: "board" | "dark" }) {
  const { lang, t } = useLang();
  const avoid = useAvoid();
  const [open, setOpen] = useState(false);
  const n = avoidCount(avoid);
  const muted = tone === "dark" ? "text-zinc-400" : "text-chalk/60";

  return (
    <div className="mt-4 text-center">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
          n > 0 ? "bg-bulb text-night" : tone === "dark" ? "bg-white/10 text-zinc-200 hover:bg-white/15" : "bg-white/10 text-chalk hover:bg-white/15"
        }`}
      >
        {t("avoid.button")}
        {n > 0 && ` · ${n}`}
      </button>

      {open && (
        <div className="menu-pop mt-3 rounded-2xl bg-black/35 p-4 text-left">
          <p className="text-sm font-bold">{t("avoid.groups")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {AVOID_GROUPS.map((g) => {
              const on = avoid.groups.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => toggleGroup(g.id)}
                  aria-pressed={on}
                  className={`rounded-full px-3 py-1.5 text-sm transition ${
                    on ? "bg-red-500 font-bold text-white line-through decoration-2" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  {g.emoji} {g.label[lang]}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm font-bold">{t("avoid.foods")}</p>
          {avoid.foods.length === 0 ? (
            <p className={`mt-1 text-xs break-keep ${muted}`}>{t("avoid.none")}</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {avoid.foods.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => removeFood(f)}
                  className="rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20"
                  aria-label={t("avoid.remove", { name: foodLabel(f, lang) })}
                >
                  {foodLabel(f, lang)} ✕
                </button>
              ))}
            </div>
          )}

          <p className={`mt-4 text-xs leading-5 break-keep ${muted}`}>{t("avoid.note")}</p>
          <div className="mt-3 flex justify-between gap-3 text-sm">
            {n > 0 ? (
              <button type="button" onClick={() => write(NO_AVOID)} className={`underline underline-offset-4 ${muted}`}>
                {t("avoid.clear")}
              </button>
            ) : (
              <span />
            )}
            <button type="button" onClick={() => setOpen(false)} className="font-semibold underline underline-offset-4">
              {t("avoid.close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** 결과 아래 "이 음식 다시 안 나오게" 버튼. 누른 뒤에는 되돌리기로 바뀐다. */
export function AvoidThis({ name, className = "" }: { name: string; className?: string }) {
  const { t } = useLang();
  const avoid = useAvoid();
  const avoided = avoid.foods.includes(name);
  return (
    <p className={`text-sm ${className}`}>
      {avoided ? (
        <>
          <span className="opacity-80">{t("avoid.done")}</span>{" "}
          <button type="button" onClick={() => removeFood(name)} className="font-semibold underline underline-offset-4">
            {t("avoid.undo")}
          </button>
        </>
      ) : (
        <button type="button" onClick={() => addFood(name)} className="underline underline-offset-4 opacity-80 hover:opacity-100">
          {t("avoid.this")}
        </button>
      )}
    </p>
  );
}
