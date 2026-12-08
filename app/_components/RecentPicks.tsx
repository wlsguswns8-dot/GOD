"use client";

import { useState, useSyncExternalStore } from "react";
import { REGIONS } from "../regions";
import { mapSearchUrl } from "../format";
import { DATE_LOCALE } from "../i18n";
import { useLang } from "./LangProvider";

/** 도파민 룰렛에서 뽑은 음식. 로그인하지 않아도 이 브라우저에 남겨서 다시 볼 수 있게 한다. */
const KEY = "recent-picks";
const EVENT = "recent-picks-change";
const MAX = 20;

type Entry = { at: number; r: string; f: string };

let cache: { raw: string | null; value: Entry[] } | null = null;
const EMPTY: Entry[] = [];

function read(): Entry[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (cache && cache.raw === raw) return cache.value;
  let value: Entry[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      value = parsed
        .filter(
          (e): e is Entry =>
            !!e && typeof e === "object" && typeof e.at === "number" && typeof e.r === "string" && typeof e.f === "string",
        )
        .slice(0, MAX);
    }
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(list: Entry[]) {
  try {
    if (list.length) localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
    else localStorage.removeItem(KEY);
  } catch {
    // 저장이 막힌 브라우저면 기록을 남기지 못한다.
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

/** 방금 뽑은 음식을 맨 앞에 넣는다. */
export function rememberPick(regionId: string, foodKo: string) {
  write([{ at: Date.now(), r: regionId, f: foodKo }, ...read()]);
}

/** "🕘 최근 뽑은 음식" 접이식 목록. 기록이 없으면 아무것도 그리지 않는다. */
export function RecentPicks() {
  const { lang, t } = useLang();
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  const [open, setOpen] = useState(false);
  if (list.length === 0) return null;

  return (
    <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-sm font-bold text-zinc-200"
      >
        <span>
          {t("recent.title")} ({list.length})
        </span>
        <span aria-hidden>{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <>
          <ul className="mt-3 grid gap-1.5">
            {list.map((e) => {
              const region = REGIONS.find((r) => r.id === e.r);
              const food = region?.foods.find((x) => x.name.ko === e.f);
              if (!region || !food) return null;
              return (
                <li key={e.at} className="flex items-center gap-2 text-sm">
                  <span className="w-16 shrink-0 text-xs text-zinc-400">
                    {new Date(e.at).toLocaleDateString(DATE_LOCALE[lang], { month: "numeric", day: "numeric" })}
                  </span>
                  <a
                    href={mapSearchUrl(`${region.id} ${food.name.ko}`, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 flex-1 truncate text-zinc-100 underline-offset-4 hover:underline"
                  >
                    {food.emoji} {food.name[lang]} <span className="text-zinc-400">· {region.short[lang]}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
            <span>{t("recent.note")}</span>
            <button type="button" onClick={() => write([])} className="underline underline-offset-4 hover:text-zinc-200">
              {t("recent.clear")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
