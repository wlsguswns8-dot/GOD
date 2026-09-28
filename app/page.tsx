"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORIES,
  CHARGE_AMOUNT,
  COMMENTS,
  FREE_ROLLS,
  MAX_PAID_ROLLS,
  MENUS,
  PAID_ROLL_COST,
  STARVE_BONUS,
  STARVE_CHANCE,
  type Category,
  type Menu,
} from "./menus";
import { SERVER_SNAPSHOT, parseWallet, saveWallet, useWalletRaw, type Wallet } from "./wallet";

type Result = { kind: "menu"; menu: Menu; comment: string } | { kind: "starve" };

const STARVE_LABEL = "굶는다";

function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function won(n: number) {
  return n.toLocaleString("ko-KR");
}

function SkullIcon() {
  return (
    <svg viewBox="0 0 120 120" className="skull mx-auto h-28 w-28" role="img" aria-label="해골">
      <path
        d="M60 8C33 8 14 27 14 53c0 15 7 27 18 34v13c0 5 4 9 9 9h38c5 0 9-4 9-9V87c11-7 18-19 18-34C106 27 87 8 60 8Z"
        fill="#f4f4f5"
      />
      <ellipse cx="41" cy="55" rx="12" ry="13" fill="#18181b" />
      <ellipse cx="79" cy="55" rx="12" ry="13" fill="#18181b" />
      <path d="M60 68l-8 14h16l-8-14Z" fill="#18181b" />
      <path d="M38 92h44" stroke="#18181b" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 94v14M60 94v14M72 94v14" stroke="#18181b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function Home() {
  const raw = useWalletRaw();
  const ready = raw !== SERVER_SNAPSHOT;
  const wallet = useMemo(() => parseWallet(raw), [raw]);

  const [filter, setFilter] = useState<Category | "전체">("전체");
  const [result, setResult] = useState<Result | null>(null);
  const [rolling, setRolling] = useState(false);
  const [rollingText, setRollingText] = useState("");
  const [payOpen, setPayOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const lastName = useRef<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const pool = filter === "전체" ? MENUS : MENUS.filter((m) => m.category === filter);

  const freeLeft = Math.max(0, FREE_ROLLS - wallet.freeUsed);
  const paidLeft = Math.max(0, MAX_PAID_ROLLS - wallet.paidUsed);
  const chargesLeft = Math.max(0, MAX_PAID_ROLLS - wallet.charges);
  const soldOut = freeLeft === 0 && paidLeft === 0;
  const needsPayment = freeLeft === 0 && paidLeft > 0 && wallet.credits < PAID_ROLL_COST;

  function decide(): Result {
    if (Math.random() < STARVE_CHANCE) return { kind: "starve" };
    const candidates = pool.length > 1 ? pool.filter((m) => m.name !== lastName.current) : pool;
    return { kind: "menu", menu: pickRandom(candidates), comment: pickRandom(COMMENTS) };
  }

  function roll() {
    if (rolling || !ready || soldOut) return;
    if (needsPayment) {
      setPayOpen(true);
      return;
    }

    const next: Wallet =
      freeLeft > 0
        ? { ...wallet, freeUsed: wallet.freeUsed + 1 }
        : { ...wallet, paidUsed: wallet.paidUsed + 1, credits: wallet.credits - PAID_ROLL_COST };

    const final = decide();
    if (final.kind === "starve") next.credits += STARVE_BONUS;

    // 횟수와 크래딧은 누르는 즉시 반영해서 새로고침으로 되돌릴 수 없게 한다.
    saveWallet(next);
    setRolling(true);
    setResult(null);

    let delay = 0;
    for (let i = 0; i < 14; i++) {
      delay += 40 + i * 8;
      timers.current.push(
        setTimeout(() => {
          setRollingText(Math.random() < 0.08 ? STARVE_LABEL : pickRandom(pool).name);
        }, delay),
      );
    }
    timers.current.push(
      setTimeout(() => {
        setResult(final);
        setRolling(false);
        lastName.current = final.kind === "menu" ? final.menu.name : STARVE_LABEL;
      }, delay + 120),
    );
  }

  function pay() {
    if (paying || chargesLeft === 0) return;
    setPaying(true);
    // 모의 결제. 실제 결제대행사를 붙일 때는 이 부분을 결제 요청과 서버 승인 확인으로 바꾼다.
    timers.current.push(
      setTimeout(() => {
        saveWallet({ ...wallet, charges: wallet.charges + 1, credits: wallet.credits + CHARGE_AMOUNT });
        setPaying(false);
        setPayOpen(false);
      }, 900),
    );
  }

  const starving = result?.kind === "starve";

  let buttonLabel = "저녁 메뉴 뽑기";
  if (rolling) buttonLabel = "고르는 중...";
  else if (soldOut) buttonLabel = "오늘은 여기까지! 내일 다시 만나요";
  else if (needsPayment) buttonLabel = `크래딧 충전하고 뽑기 (${won(CHARGE_AMOUNT)}원)`;
  else if (freeLeft === 0) buttonLabel = `${won(PAID_ROLL_COST)} 크래딧으로 뽑기`;
  else if (result) buttonLabel = "다시 뽑기";

  return (
    <main
      className={`flex min-h-screen items-center justify-center p-4 transition-colors duration-500 sm:p-6 ${
        starving ? "bg-zinc-800" : "bg-[#f3efe9]"
      }`}
    >
      <section
        className={`w-full max-w-xl rounded-[32px] border p-6 text-center shadow-[0_30px_80px_rgba(0,0,0,0.12)] backdrop-blur-sm transition-colors duration-500 sm:p-10 ${
          starving ? "border-white/10 bg-zinc-900/80 text-zinc-100" : "border-black/5 bg-white/80 text-zinc-900"
        }`}
      >
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">today&apos;s dinner</p>
        <h1 className="mt-3 text-2xl font-bold leading-snug break-keep sm:text-3xl">
          오늘도 수고한 당신을 위한 저녁 메뉴
        </h1>

        <div
          className={`mt-6 grid grid-cols-3 gap-2 rounded-2xl p-3 text-sm ${
            starving ? "bg-white/5" : "bg-black/[0.03]"
          }`}
        >
          <div>
            <p className="text-xs text-zinc-500">무료 남은 횟수</p>
            <p className="mt-1 font-bold">{ready ? `${freeLeft} / ${FREE_ROLLS}` : "-"}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">유료 남은 횟수</p>
            <p className="mt-1 font-bold">{ready ? `${paidLeft} / ${MAX_PAID_ROLLS}` : "-"}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">보유 크래딧</p>
            <p className="mt-1 font-bold">{ready ? won(wallet.credits) : "-"}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {(["전체", ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              disabled={rolling}
              onClick={() => setFilter(c)}
              className={`rounded-full px-3 py-1.5 text-sm transition disabled:opacity-50 ${
                filter === c
                  ? starving
                    ? "bg-zinc-100 text-zinc-900"
                    : "bg-zinc-900 text-white"
                  : starving
                    ? "bg-white/10 text-zinc-300 hover:bg-white/20"
                    : "bg-black/5 text-zinc-700 hover:bg-black/10"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div
          className={`mt-6 flex min-h-[220px] flex-col items-center justify-center rounded-3xl px-4 py-8 ${
            starving ? "bg-black/30" : "bg-[#f8f5f0]"
          }`}
          aria-live="polite"
        >
          {rolling && <p className="animate-pulse text-3xl font-bold text-zinc-400 sm:text-4xl">{rollingText}</p>}

          {!rolling && !result && (
            <p className="text-zinc-500">
              {soldOut ? "오늘 뽑기를 모두 사용했어요." : "아래 버튼을 눌러 오늘 저녁을 정해보세요."}
            </p>
          )}

          {!rolling && result?.kind === "menu" && (
            <div className="menu-pop">
              <div className="text-6xl">{result.menu.emoji}</div>
              <span className="mt-4 inline-block rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
                {result.menu.category}
              </span>
              <p className="mt-3 text-4xl font-extrabold break-keep sm:text-5xl">{result.menu.name}</p>
              <p className="mt-3 text-sm text-zinc-600">{result.comment}</p>
              <a
                href={`https://map.naver.com/p/search/${encodeURIComponent(result.menu.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
              >
                근처 {result.menu.name} 맛집 찾기
              </a>
            </div>
          )}

          {!rolling && result?.kind === "starve" && (
            <div className="menu-pop">
              <SkullIcon />
              <span className="mt-4 inline-block rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-zinc-900">
                +{won(STARVE_BONUS)} 크래딧 보너스!
              </span>
              <p className="mt-3 text-4xl font-extrabold sm:text-5xl">{STARVE_LABEL}</p>
              <p className="mt-3 text-sm text-zinc-400">오늘은 공복의 날… 대신 보너스 크래딧을 드려요.</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={roll}
          disabled={rolling || !ready || soldOut}
          className={`mt-6 w-full rounded-full px-6 py-4 text-lg font-semibold transition disabled:opacity-60 ${
            starving ? "bg-zinc-100 text-zinc-900 hover:bg-white" : "bg-zinc-900 text-white hover:bg-zinc-700"
          }`}
        >
          {buttonLabel}
        </button>

        <p className="mt-4 text-xs leading-5 text-zinc-500">
          하루 무료 {FREE_ROLLS}회, 이후 1회당 {won(PAID_ROLL_COST)}원 (최대 {MAX_PAID_ROLLS}회{" "}
          {won(PAID_ROLL_COST * MAX_PAID_ROLLS)}원까지)
          <br />
          굶는다 {Math.round(STARVE_CHANCE * 100)}% 확률 · 당첨 시 {won(STARVE_BONUS)} 크래딧 보너스
        </p>
      </section>

      {payOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pay-title"
          onClick={() => {
            if (!paying) setPayOpen(false);
          }}
        >
          <div
            className="menu-pop w-full max-w-sm rounded-3xl bg-white p-6 text-center text-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-4xl">💳</p>
            <h2 id="pay-title" className="mt-3 text-xl font-bold">
              크래딧 충전
            </h2>
            <p className="mt-2 text-sm text-zinc-600 break-keep">
              무료 뽑기를 모두 썼어요. {won(CHARGE_AMOUNT)}원을 결제하면 {won(CHARGE_AMOUNT)} 크래딧이 충전되고, 1회
              뽑을 수 있어요.
            </p>
            <div className="mt-4 rounded-2xl bg-zinc-100 p-3 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">결제 금액</span>
                <span className="font-bold">{won(CHARGE_AMOUNT)}원</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-zinc-500">보유 크래딧</span>
                <span>{won(wallet.credits)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-zinc-500">오늘 남은 결제 횟수</span>
                <span>
                  {chargesLeft} / {MAX_PAID_ROLLS}
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs text-red-500">테스트용 모의 결제예요. 실제로 돈이 나가지 않습니다.</p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setPayOpen(false)}
                disabled={paying}
                className="flex-1 rounded-full bg-zinc-100 px-4 py-3 font-medium hover:bg-zinc-200 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={pay}
                disabled={paying || chargesLeft === 0}
                className="flex-1 rounded-full bg-zinc-900 px-4 py-3 font-semibold text-white hover:bg-zinc-700 disabled:opacity-50"
              >
                {paying ? "결제 중..." : chargesLeft === 0 ? "결제 한도 도달" : `${won(CHARGE_AMOUNT)}원 결제`}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
