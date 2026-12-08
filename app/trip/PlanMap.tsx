"use client";

import { useEffect, useMemo, useState } from "react";
import { decodePlan, describeSlot, kakaoPlaceId, type PinnedPlace } from "../trip";
import { tx } from "../trip-text";
import { KakaoMap } from "../_components/KakaoMap";
import { useLang } from "../_components/LangProvider";

type Place = { name: string; address: string; phone: string; url: string; lat: number; lng: number; distance: number | null };
/** options 는 같은 칸에 넣을 수 있는 다른 가게 후보 */
type Stop = { slot: number; place: Place | null; pinned?: boolean; options: Place[] };

function distText(m: number) {
  return m < 1000 ? `${m}m` : `${(m / 1000).toFixed(1)}km`;
}
type Leg = { km: number; min: number; mode: "walk" | "car" } | null;
type DayMap = { stops: Stop[]; legs: Leg[] };

/**
 * "🗺️ 지도와 동선 보기". 하루씩 칸마다 실제 장소를 찾아 번호를 찍고 순서대로 잇는다.
 * 누를 때만 찾아서, 보지 않는 사람 때문에 카카오 검색 한도를 쓰지 않게 한다.
 */
export function PlanMap({
  code,
  onPin,
}: {
  code: string;
  /** 고칠 수 있는 화면(여행 룰렛)에서만 준다. 칸 순서와 정한 가게(null 이면 해제)를 받는다. */
  onPin?: (slot: number, place: PinnedPlace | null) => void;
}) {
  const { lang } = useLang();
  const plan = useMemo(() => decodePlan(code), [code]);
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState(0);
  const [data, setData] = useState<Record<string, DayMap | "error">>({});
  const key = `${code}:${day}`;
  const current = data[key];
  /** "다른 가게 보기"를 펼친 칸 */
  const [more, setMore] = useState<number | null>(null);
  const pinPlace = (slot: number, p: Place) => {
    const id = kakaoPlaceId(p.url);
    if (id && onPin) onPin(slot, { name: p.name, lat: p.lat, lng: p.lng, id });
  };

  useEffect(() => {
    if (!open || current) return;
    let alive = true;
    // v=2: 후보 가게(options)가 생기기 전 캐시된 응답을 피한다.
    fetch(`/api/trip-map?p=${encodeURIComponent(code)}&day=${day}&v=2`)
      .then((res) => (res.ok ? (res.json() as Promise<DayMap>) : Promise.reject(new Error(String(res.status)))))
      .then((d) => alive && setData((m) => ({ ...m, [key]: d })))
      .catch(() => alive && setData((m) => ({ ...m, [key]: "error" })));
    return () => {
      alive = false;
    };
  }, [open, current, code, day, key]);

  const points = useMemo(() => {
    if (!current || current === "error") return [];
    return current.stops.flatMap((s, i) => (s.place ? [{ lat: s.place.lat, lng: s.place.lng, label: s.place.name, n: i + 1 }] : []));
  }, [current]);

  if (!plan) return null;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-5 w-full rounded-2xl border-2 border-bulb/60 px-4 py-3 font-semibold text-bulb transition hover:bg-bulb/10"
      >
        {tx(lang, onPin ? "mapOpenPin" : "mapOpen")}
      </button>
    );
  }

  return (
    <section className="mt-5 rounded-2xl bg-black/20 p-3 text-left sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl">{tx(lang, "mapTitle")}</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-chalk/60 underline underline-offset-4">
          {tx(lang, "mapClose")}
        </button>
      </div>
      {plan.nights > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {Array.from({ length: plan.nights + 1 }, (_, d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDay(d)}
              className={`rounded-full px-3 py-1.5 text-sm ${d === day ? "bg-bulb font-bold text-night" : "bg-white/10 hover:bg-white/15"}`}
            >
              {tx(lang, "day", { n: d + 1 })}
            </button>
          ))}
        </div>
      )}

      {!current && <p className="mt-3 animate-pulse text-sm text-chalk/70">{tx(lang, "mapLoading")}</p>}
      {current === "error" && <p className="mt-3 text-sm text-red-300">{tx(lang, "mapErr")}</p>}
      {current && current !== "error" && (
        <>
          {points.length > 0 && (
            <div className="mt-3">
              <KakaoMap points={points} line className="h-72" />
            </div>
          )}
          <ol className="mt-3 grid gap-1.5 text-sm">
            {current.stops.map((s, i) => {
              const slot = plan.slots[s.slot];
              const info = slot ? describeSlot(plan, slot, lang) : null;
              const leg = i > 0 ? current.legs[i - 1] : null;
              return (
                <li key={s.slot}>
                  {leg && (
                    <p className="py-0.5 pl-8 text-xs text-chalk/55">
                      {tx(lang, leg.mode === "walk" ? "mapWalk" : "mapCar", { m: leg.min, km: leg.km })}
                    </p>
                  )}
                  <div className="flex gap-2 rounded-xl bg-black/20 px-3 py-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-semibold">
                        {info?.emoji} {info?.title}
                      </span>
                      {s.place ? (
                        <span className="block text-xs text-chalk/65">
                          →{" "}
                          <a href={s.place.url} target="_blank" rel="noopener noreferrer" className="text-bulb underline underline-offset-2">
                            {s.place.name}
                          </a>
                          {s.place.address && ` · ${s.place.address}`}
                          {s.place.phone && ` · ${s.place.phone}`}
                          {s.pinned && <span className="ml-1 rounded bg-bulb/20 px-1 text-bulb">{tx(lang, "pinDone")}</span>}
                          {onPin && s.pinned && (
                            <button type="button" onClick={() => onPin(s.slot, null)} className="ml-2 underline underline-offset-2">
                              {tx(lang, "pinClear")}
                            </button>
                          )}
                        </span>
                      ) : (
                        <span className="block text-xs text-chalk/50">{tx(lang, "mapNone")}</span>
                      )}
                      <span className="mt-1 flex flex-wrap gap-1.5 text-xs">
                        {onPin && !s.pinned && s.place && kakaoPlaceId(s.place.url) && (
                          <button
                            type="button"
                            onClick={() => pinPlace(s.slot, s.place!)}
                            className="rounded-full bg-bulb/15 px-2.5 py-1 font-semibold text-bulb hover:bg-bulb/25"
                          >
                            {tx(lang, "pinThis")}
                          </button>
                        )}
                        {s.options.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setMore(more === s.slot ? null : s.slot)}
                            aria-expanded={more === s.slot}
                            className="rounded-full bg-white/10 px-2.5 py-1 hover:bg-white/20"
                          >
                            {more === s.slot ? tx(lang, "optHide") : tx(lang, "optShow", { n: s.options.length })}
                          </button>
                        )}
                      </span>
                      {more === s.slot && (
                        <ul className="mt-2 grid gap-1.5">
                          {s.options.map((o) => (
                            <li key={o.url} className="flex items-center gap-2 rounded-lg bg-black/25 px-2.5 py-2 text-xs">
                              <span className="min-w-0 flex-1">
                                <a href={o.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-chalk underline-offset-2 hover:underline">
                                  {o.name}
                                </a>
                                <span className="block text-chalk/55">
                                  {[o.distance !== null ? `📏 ${distText(o.distance)}` : null, o.address].filter(Boolean).join(" · ")}
                                </span>
                              </span>
                              {onPin && kakaoPlaceId(o.url) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMore(null);
                                    pinPlace(s.slot, o);
                                  }}
                                  className="shrink-0 rounded-full bg-bulb/15 px-2.5 py-1 font-semibold text-bulb hover:bg-bulb/25"
                                >
                                  {tx(lang, "pinShort")}
                                </button>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-xs leading-5 break-keep text-chalk/55">{tx(lang, "mapNote")}</p>
        </>
      )}
    </section>
  );
}
