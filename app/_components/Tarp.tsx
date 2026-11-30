"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";

// 천막 아래로 늘어진 전선 두 줄. 각 줄에 알전구를 같은 간격으로 단다.
const SWAGS = 2;
const PER_SWAG = 7;
const TOP = 4;
const SAG = 72; // 2차 곡선의 처짐 정도. 가장 낮은 곳이 TOP + SAG / 4 가 된다.

const BULBS = Array.from({ length: SWAGS * PER_SWAG }, (_, i) => {
  const swag = Math.floor(i / PER_SWAG);
  const t = ((i % PER_SWAG) + 0.5) / PER_SWAG;
  return { left: ((swag + t) / SWAGS) * 100, top: TOP + SAG * t * (1 - t) };
});

const WIRE = Array.from({ length: SWAGS }, (_, s) => {
  const x0 = (s / SWAGS) * 100;
  const x1 = ((s + 1) / SWAGS) * 100;
  return `M${x0} ${TOP} Q${(x0 + x1) / 2} ${TOP + SAG / 2} ${x1} ${TOP}`;
}).join(" ");

/**
 * 화면 맨 위 포장마차 천막. 간판 글씨로 사이트 이름을 쓰고, 아래에 알전구를 단다.
 * 간판을 누르면 첫 화면으로 돌아간다. 첫 화면 안에서는 주소가 같아 링크로는 상태가 안 바뀌므로 onHome 으로 직접 되돌린다.
 */
export function Tarp({ lightsOut = false, onHome }: { lightsOut?: boolean; onHome?: () => void }) {
  const { t } = useLang();
  const sign = "rounded-xl transition hover:brightness-110 focus-visible:outline-offset-4";

  return (
    <header className="relative z-20 w-full">
      {/* 휴대폰에서는 오른쪽 위 언어 버튼 자리만큼 양옆을 비워 제목과 겹치지 않게 한다. */}
      <div className="tarp-cloth px-12 pt-14 pb-5 text-center sm:px-4 sm:pt-14">
        <h1 className="font-display text-[2.6rem] leading-none text-chalk [text-shadow:0_3px_0_rgba(110,28,0,0.55)] break-keep sm:text-6xl">
          {onHome ? (
            <button type="button" onClick={onHome} title={t("nav.home")} className={`cursor-pointer ${sign}`}>
              {t("site.name")}
            </button>
          ) : (
            <Link href="/" title={t("nav.home")} className={sign}>
              {t("site.name")}
            </Link>
          )}
        </h1>
        {/* 어느 언어로 보든 한국 음식·한국 지역 이야기라는 걸 바로 알 수 있게 한다. */}
        <p className="mt-2 text-xs font-semibold text-chalk/90 break-keep sm:text-sm">{t("korea.badge")}</p>
      </div>
      <div className="tarp-edge" aria-hidden="true" />

      <div className="relative -mt-3 h-12" aria-hidden="true">
        <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 48" preserveAspectRatio="none">
          <path d={WIRE} fill="none" stroke="#0a0c1f" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {BULBS.map((b, i) => (
          <span
            key={i}
            className="absolute flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${b.left}%`, top: b.top }}
          >
            <span className="h-1.5 w-1 bg-[#0a0c1f]" />
            <span
              className={`bulb h-3 w-3 rounded-full ${lightsOut ? "bulb-off" : ""}`}
              style={{ animationDelay: `${300 + i * 90}ms` }}
            />
          </span>
        ))}
      </div>
    </header>
  );
}
