import { useLang } from "./LangProvider";

export type WheelSlice = { label: string; starve: boolean };

const COLORS = ["#fb923c", "#fcd34d", "#fda4af", "#6ee7b7", "#93c5fd", "#c4b5fd", "#f9a8d4", "#5eead4"];
const R = 140;

export const SPIN_MS = 3400;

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
  pointerClassName = "border-t-zinc-900",
}: {
  slices: WheelSlice[];
  rotation: number;
  /** 맨 위 화살표 색. 어두운 배경에서는 밝은 색으로 바꿔 쓴다. */
  pointerClassName?: string;
}) {
  const { t } = useLang();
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
        <circle r={R + 6} fill="#18181b" />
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
                stroke="#fff"
                strokeWidth="2"
              />
            );
          })
        )}
        {slices.map((s, i) => (
          <g key={`t${i}`} transform={`rotate(${i * per + per / 2})`}>
            <text
              transform={radial ? `translate(0 ${-R * 0.6}) rotate(-90)` : `translate(0 ${-R * 0.62})`}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={fontSize}
              fontWeight={700}
              fill={s.starve ? "#fafafa" : "#18181b"}
            >
              {s.starve ? `💀 ${shorten(s.label, maxWidth)}` : shorten(s.label, maxWidth)}
            </text>
          </g>
        ))}
        <circle r="22" fill="#fff" stroke="#18181b" strokeWidth="4" />
        <circle r="6" fill="#18181b" />
      </svg>
    </div>
  );
}
