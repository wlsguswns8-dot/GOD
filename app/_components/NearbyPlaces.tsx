"use client";

import { useMemo, useState } from "react";
import { KakaoMap } from "./KakaoMap";
import { useLang } from "./LangProvider";

type Place = { name: string; address: string; phone: string; url: string; category: string; lat: number; lng: number; distance: number | null };

/**
 * "📍 근처 가게 지도로 보기". 카카오맵에서 실제 가게를 찾아 지도와 목록으로 보여준다.
 * nearMe 면 내 위치를 물어서 그 근처를 가까운 순서로 찾는다(위치는 검색에만 쓰고 저장하지 않는다).
 */
export function NearbyPlaces({ query, nearMe = false, tone = "dark" }: { query: string; nearMe?: boolean; tone?: "dark" | "light" }) {
  const { t } = useLang();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error" | "needLoc">("idle");
  const [places, setPlaces] = useState<Place[]>([]);
  const muted = tone === "light" ? "text-night/60" : "text-zinc-400";
  const card = tone === "light" ? "bg-night/5" : "bg-white/5";

  async function search(pos: { lat: number; lng: number } | null) {
    const params = new URLSearchParams({ q: query, c: "food" });
    if (pos) {
      params.set("lat", String(pos.lat));
      params.set("lng", String(pos.lng));
    }
    try {
      const res = await fetch(`/api/places?${params}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { places: Place[] };
      setPlaces(data.places);
      setState("done");
    } catch {
      setState("error");
    }
  }

  function open() {
    setState("loading");
    if (!nearMe) return void search(null);
    if (!("geolocation" in navigator)) return setState("needLoc");
    navigator.geolocation.getCurrentPosition(
      (p) => search({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setState("needLoc"),
      { maximumAge: 10 * 60 * 1000, timeout: 10000 },
    );
  }

  const points = useMemo(() => places.map((p, i) => ({ lat: p.lat, lng: p.lng, label: p.name, n: i + 1 })), [places]);

  if (state === "idle" || state === "loading") {
    return (
      <button
        type="button"
        onClick={open}
        disabled={state === "loading"}
        className={`mt-3 w-full rounded-full border px-4 py-2.5 text-sm font-bold transition disabled:opacity-60 ${
          tone === "light" ? "border-night/25 text-night hover:bg-night/5" : "border-white/25 text-white hover:bg-white/10"
        }`}
      >
        {state === "loading" ? t("places.loading") : t(nearMe ? "places.openNear" : "places.open")}
      </button>
    );
  }

  if (state === "needLoc" || state === "error") {
    return <p className={`mt-3 text-sm ${muted}`}>{t(state === "needLoc" ? "places.needLoc" : "places.err")}</p>;
  }

  if (places.length === 0) return <p className={`mt-3 text-sm ${muted}`}>{t("places.none")}</p>;

  return (
    <div className="mt-3 text-left">
      <KakaoMap points={points} className="h-56" />
      <ol className="mt-2 grid gap-1.5">
        {places.map((p, i) => (
          <li key={p.url || i} className={`rounded-xl px-3 py-2 text-sm ${card}`}>
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-bold underline-offset-4 hover:underline">
              {i + 1}. {p.name}
            </a>
            {p.distance !== null && <span className={`ml-1.5 text-xs ${muted}`}>{p.distance < 1000 ? `${p.distance}m` : `${(p.distance / 1000).toFixed(1)}km`}</span>}
            <p className={`text-xs ${muted}`}>
              {p.address}
              {p.phone && ` · ${p.phone}`}
            </p>
          </li>
        ))}
      </ol>
      <p className={`mt-2 text-xs break-keep ${muted}`}>{t("places.note")}</p>
    </div>
  );
}
