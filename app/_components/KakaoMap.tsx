"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 카카오맵 JavaScript 키. 카카오 개발자 설정에 등록한 사이트 주소에서만 작동하는 키라 코드에 둬도 된다.
 * (장소 검색용 REST 키는 비밀이라 서버의 KAKAO_REST_KEY 에만 둔다.)
 */
const KAKAO_JS_KEY = "607c5ddb1dcc06430fbede85783ae9d1";

export type MapPoint = { lat: number; lng: number; label: string; n?: number };

/* eslint-disable @typescript-eslint/no-explicit-any */
type KakaoGlobal = { maps: any };

let loading: Promise<KakaoGlobal> | null = null;

/** 카카오맵 스크립트를 한 번만 불러온다. */
function loadKakao(): Promise<KakaoGlobal> {
  const w = window as unknown as { kakao?: KakaoGlobal };
  if (w.kakao?.maps?.LatLng) return Promise.resolve(w.kakao);
  loading ??= new Promise<KakaoGlobal>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&autoload=false`;
    script.async = true;
    script.onload = () => {
      const k = (window as unknown as { kakao?: KakaoGlobal }).kakao;
      if (!k) return reject(new Error("kakao 없음"));
      k.maps.load(() => resolve(k));
    };
    script.onerror = () => {
      loading = null;
      reject(new Error("카카오맵 스크립트를 불러오지 못함"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** 점마다 번호 표시를 찍고, line 이면 순서대로 선을 잇는다. */
export function KakaoMap({ points, line = false, className = "h-64" }: { points: MapPoint[]; line?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!box.current || points.length === 0) return;
    loadKakao()
      .then((kakao) => {
        if (!alive || !box.current) return;
        const { maps } = kakao;
        box.current.innerHTML = "";
        const map = new maps.Map(box.current, { center: new maps.LatLng(points[0].lat, points[0].lng), level: 5 });
        const bounds = new maps.LatLngBounds();
        const path: any[] = [];
        points.forEach((p, i) => {
          const pos = new maps.LatLng(p.lat, p.lng);
          bounds.extend(pos);
          path.push(pos);
          const pin = document.createElement("div");
          pin.title = p.label;
          pin.textContent = String(p.n ?? i + 1);
          pin.style.cssText =
            "min-width:26px;height:26px;padding:0 6px;border-radius:13px;background:#e11d48;color:#fff;font:700 13px/26px sans-serif;text-align:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);transform:translateY(-50%)";
          new maps.CustomOverlay({ position: pos, content: pin, map });
        });
        if (line && path.length > 1) {
          new maps.Polyline({ map, path, strokeWeight: 4, strokeColor: "#e11d48", strokeOpacity: 0.8, strokeStyle: "shortdash" });
        }
        if (points.length > 1) map.setBounds(bounds, 40, 40, 40, 40);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [points, line]);

  if (failed) return null;
  return <div ref={box} className={`w-full overflow-hidden rounded-2xl bg-black/20 ${className}`} />;
}
