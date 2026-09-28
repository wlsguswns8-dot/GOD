"use client";

import { useState } from "react";

function HandWaveIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      viewBox="0 0 220 220"
      className={`wave-hand ${visible ? "visible opacity-100" : "invisible opacity-0"}`}
      aria-hidden="true"
      role="img"
    >
      <g fill="#111111">
        <path d="M63 92c0-7 5-12 12-12s12 5 12 12v20h14V58c0-7 5-12 12-12s12 5 12 12v54h14V42c0-7 5-12 12-12s12 5 12 12v70h13c7 0 13 6 13 13v21c0 24-19 43-43 43H105c-26 0-47-21-47-47V92c0-7 5-12 12-12s12 5 12 12v20h14V92Z" />
        <path d="M76 112h14v40H76zm26-38h14v78h-14zm27 10h14v68h-14zm28-14h14v82h-14z" />
      </g>
    </svg>
  );
}

export default function Home() {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3efe9] p-6 text-zinc-900">
      <section className="w-full max-w-xl rounded-[32px] border border-black/5 bg-white/80 p-8 shadow-[0_30px_80px_rgba(0,0,0,0.12)] backdrop-blur-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
              안내
            </p>
            <h1 className="mt-2 text-2xl font-semibold">우리 집 주소</h1>
          </div>

          <button
            type="button"
            onClick={() => setIsRevealed((prev) => !prev)}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
          >
            {isRevealed ? "주소 숨기기" : "주소 보기"}
          </button>
        </div>

        <div className="mt-8 flex items-center gap-5">
          <HandWaveIcon visible={isRevealed} />

          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
              address
            </p>
            <p
              className={`mt-3 text-xl font-semibold leading-relaxed break-words sm:text-2xl ${
                isRevealed ? "text-zinc-900" : "select-none text-zinc-400 blur-[3px]"
              }`}
            >
              {isRevealed ? "서울특별시 강남구 테헤란로 123" : "••••••••••••••"}
            </p>
          </div>
        </div>

        <p className="mt-6 text-sm leading-6 text-zinc-600">
          주소가 드러나면 검은 손이 살짝 흔들어 인사해 줍니다.
        </p>
      </section>
    </main>
  );
}
