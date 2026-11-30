import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";

export type WheelSlice = { label: string; starve: boolean };

// 포장마차에서 볼 수 있는 색: 주황 천막, 알전구, 소주병, 분필, 파란 천막, 플라스틱 컵, 귤, 오이
const COLORS = ["#ee6a2c", "#ffc857", "#5dbb86", "#f3eedf", "#7fb2e0", "#f29ba8", "#f7a04b", "#a8d8b0"];
const R = 140;

export const SPIN_MS = 3400;
/** 돌기 시작하고 이만큼 지나 바퀴가 빨리 돌 때 글자 방향을 바꾼다. */
const FLIP_DELAY_MS = 180;

function point(deg: number, r: number) {
  const rad = (deg * Math.PI) / 180;
  return `${(r * Math.sin(rad)).toFixed(2)} ${(-r * Math.cos(rad)).toFixed(2)}`;
}

// 칸이 이보다 많으면 칸이 좁아서 글자를 가로 대신 바깥쪽을 향해 세로로 쓴다.
const RADIAL_FROM = 11;

/** 칸에 들어가도록 줄인다. 폭은 한글·일본어 한 글자를 1, 영문·숫자를 0.55로 센다. */
function shorten(label: string, maxWidth: number) {
  // 끝에 붙은 괄호 설명은 칸에서 뺀다. "Kimchi Stew (Kimchi-jjigae)" → "Kimchi Stew"
  const text = label.replace(/\s*[(（].*[)）]$/, "");
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    width += text.charCodeAt(i) < 0x2e80 ? 0.55 : 1;
    if (width > maxWidth) return `${text.slice(0, i).trimEnd()}…`;
  }
  return text;
}

/** 슬라이스 k가 맨 위 화살표 아래에 오도록 하는 다음 회전 각도를 계산한다. */
export function nextRotation(current: number, index: number, count: number) {
  const per = 360 / count;
  const jitter = (Math.random() - 0.5) * per * 0.6;
  const target = -(index * per + per / 2 + jitter);
  const spun = current + 360 * 6;
  return spun + ((((target - spun) % 360) + 360) % 360);
}

export function Wheel({
  slices,
  rotation,
  pointerClassName = "border-t-bulb",
}: {
  slices: WheelSlice[];
  rotation: number;
  /** 맨 위 화살표 색 */
  pointerClassName?: string;
}) {
  const { t } = useLang();
  // 글자를 뒤집을지는 룰렛이 멈출 자리 기준으로 정한다. 돌기 시작한 그 순간에 바꾸면 멈춰 있는 바퀴에서
  // 글자가 뒤집히는 게 보이니, 바퀴가 빨리 돌고 있을 때(조금 지난 뒤) 바꾼다.
  const [labelRotation, setLabelRotation] = useState(rotation);
  useEffect(() => {
    const timer = setTimeout(() => setLabelRotation(rotation), FLIP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [rotation]);
  const n = slices.length;
  const per = 360 / Math.max(n, 1);
  const radial = n >= RADIAL_FROM;
  const fontSize = radial ? 11 : n > 6 ? 12 : 14;
  const maxWidth = radial ? 9 : 6.5;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]">
      <div
        className={`absolute left-1/2 top-[-6px] z-10 h-0 w-0 -translate-x-1/2 border-x-[14px] border-t-[24px] border-x-transparent ${pointerClassName} drop-shadow`}
        aria-hidden="true"
      />
      <svg
        viewBox="-150 -150 300 300"
        className="h-full w-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.18)]"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.7, 0.16, 1)`,
        }}
        role="img"
        aria-label={t("wheel.aria", { list: slices.map((s) => s.label).join(", ") })}
      >
        <circle r={R + 6} fill="#0a0c1f" />
        {n === 1 ? (
          <circle r={R} fill={slices[0].starve ? "#27272a" : COLORS[0]} />
        ) : (
          slices.map((s, i) => {
            const a0 = i * per;
            const a1 = a0 + per;
            return (
              <path
                key={i}
                d={`M0 0 L${point(a0, R)} A${R} ${R} 0 ${per > 180 ? 1 : 0} 1 ${point(a1, R)} Z`}
                fill={s.starve ? "#27272a" : COLORS[i % COLORS.length]}
                stroke="#14183a"
                strokeWidth="2"
              />
            );
          })
        )}
        {slices.map((s, i) => {
          const angle = i * per + per / 2;
          // 룰렛이 멈췄을 때 이 칸이 화면에서 놓이는 각도(위쪽 0도, 시계 방향).
          const onScreen = (((angle + labelRotation) % 360) + 360) % 360;
          // 왼쪽 절반(세로 글씨)이나 아래 절반(가로 글씨)에 오는 칸은 글자를 뒤집어 거꾸로 보이지 않게 한다.
          const flip = radial ? onScreen > 180 : onScreen > 90 && onScreen < 270;
          const textTransform = radial
            ? `translate(0 ${-R * 0.6}) rotate(${flip ? 90 : -90})`
            : `translate(0 ${-R * 0.62})${flip ? " rotate(180)" : ""}`;
          return (
          <g key={`t${i}`} transform={`rotate(${angle})`}>
            <text
              transform={textTransform}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={fontSize}
              fontWeight={700}
              fill={s.starve ? "#fafafa" : "#14183a"}
            >
              {s.starve ? `💀 ${shorten(s.label, maxWidth)}` : shorten(s.label, maxWidth)}
            </text>
          </g>
          );
        })}
        <circle r="22" fill="#d42a1f" stroke="#0a0c1f" strokeWidth="4" />
        <circle r="6" fill="#ffc857" />
      </svg>
    </div>
  );
}
