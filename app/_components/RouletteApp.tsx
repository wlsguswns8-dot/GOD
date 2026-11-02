"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORIES,
  CHARGE_AMOUNT,
  COMMENTS,
  FREE_ROLLS,
  MAX_PAID_ROLLS,
  PAID_ROLL_COST,
  MENUS,
  PRICE_RANGES,
  SITUATIONS,
  STARVE_BONUS,
  STARVE_CHANCE,
  filterMenus,
  type Category,
  type Menu,
  type PriceRange,
  type Situation,
} from "../menus";
import { rangeLabel, won } from "../format";
import type { HistoryEntry, Wallet } from "../account";
import { chargeCredits, clearMyRolls, spinRoll } from "../_actions/rolls";
import { logout } from "../_actions/auth";
import { SPIN_MS, Wheel, nextRotation, type WheelSlice } from "./Wheel";
import { SkullIcon } from "./SkullIcon";
import { PayModal } from "./PayModal";
import { HistoryModal } from "./HistoryModal";
import { DopamineFlow } from "./DopamineFlow";
import { FoodBackdrop } from "./FoodBackdrop";
import { Footer } from "./Footer";

type Result = { kind: "menu"; menu: Menu; comment: string } | { kind: "starve" };
type Step = 1 | 2 | 3;

const STARVE_LABEL = "굶는다";
const WHEEL_SIZE = 8;

function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 후보 메뉴로 룰렛 칸을 만든다. 당첨 메뉴(또는 굶는다)가 들어갈 칸 번호도 함께 돌려준다. */
function buildWheel(pool: Menu[], winner: Menu | null, starve: boolean) {
  const others = shuffle(winner ? pool.filter((m) => m !== winner) : pool);
  const size = Math.min(WHEEL_SIZE, Math.max(pool.length, starve ? 2 : 1));
  const picked = others.slice(0, winner ? size - 1 : size);
  const slices: WheelSlice[] = picked.map((m) => ({ label: m.name, starve: false }));
  const index = Math.floor(Math.random() * (slices.length + (winner ? 1 : 0)));
  if (winner) slices.splice(index, 0, { label: winner.name, starve: false });
  if (starve) {
    const i = Math.floor(Math.random() * slices.length);
    slices[i] = { label: STARVE_LABEL, starve: true };
    return { slices, index: i };
  }
  return { slices, index };
}

type Props = {
  nickname: string;
  /** 서버에서 불러온 이 회원의 룰렛 기록 (최신순) */
  initialHistory: HistoryEntry[];
  /** 서버에서 불러온 이 회원의 오늘 횟수와 크래딧 */
  initialWallet: Wallet;
};

export function RouletteApp({ nickname, initialHistory, initialWallet }: Props) {
  const [wallet, setWallet] = useState(initialWallet);
  const [history, setHistory] = useState(initialHistory);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState<Step>(1);
  const [range, setRange] = useState<PriceRange>("any");
  const [situation, setSituation] = useState<Situation>("저녁");
  const [category, setCategory] = useState<Category | "전체">("전체");
  const [slices, setSlices] = useState<WheelSlice[]>([]);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [dopamine, setDopamine] = useState(false);
  const lastName = useRef<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const pool = useMemo(() => filterMenus(range, situation, category), [range, situation, category]);
  const countsByCategory = useMemo(() => {
    const all = filterMenus(range, situation, "전체");
    return Object.fromEntries(CATEGORIES.map((c) => [c, all.filter((m) => m.category === c).length])) as Record<
      Category,
      number
    >;
  }, [range, situation]);

  const freeLeft = Math.max(0, FREE_ROLLS - wallet.freeUsed);
  const paidLeft = Math.max(0, MAX_PAID_ROLLS - wallet.paidUsed);
  const chargesLeft = Math.max(0, MAX_PAID_ROLLS - wallet.charges);
  const soldOut = freeLeft === 0 && paidLeft === 0;
  const needsPayment = freeLeft === 0 && paidLeft > 0 && wallet.credits < PAID_ROLL_COST;
  const empty = pool.length === 0;

  function goToWheel(nextSituation: Situation) {
    setSituation(nextSituation);
    setCategory("전체");
    setResult(null);
    setSlices(buildWheel(filterMenus(range, nextSituation, "전체"), null, false).slices);
    setStep(3);
  }

  function changeCategory(c: Category | "전체") {
    setCategory(c);
    setResult(null);
    setSlices(buildWheel(filterMenus(range, situation, c), null, false).slices);
  }

  function restart() {
    setResult(null);
    setStep(1);
  }

  async function spin() {
    if (spinning || soldOut || empty) return;
    if (needsPayment) {
      setPayOpen(true);
      return;
    }
    setSpinning(true);
    setResult(null);
    setError(null);

    // 횟수 차감과 결과 뽑기는 서버가 한다. 기록도 서버가 바로 저장해서 새로고침으로 되돌릴 수 없다.
    let res;
    try {
      res = await spinRoll({ range, situation, category, exclude: lastName.current });
    } catch {
      res = null;
    }
    if (!res?.ok) {
      setSpinning(false);
      if (res?.wallet) setWallet(res.wallet);
      if (res?.reason === "payment") setPayOpen(true);
      else setError(res?.message ?? "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
      return;
    }

    setWallet(res.wallet);
    const starve = res.starve;
    const winner = res.starve ? null : (pool.find((m) => m.name === res.menuName) ?? MENUS.find((m) => m.name === res.menuName)!);
    const final: Result = winner ? { kind: "menu", menu: winner, comment: pickRandom(COMMENTS) } : { kind: "starve" };
    setHistory((list) => [
      {
        at: Date.now(),
        name: winner?.name ?? STARVE_LABEL,
        category: winner?.category ?? null,
        price: winner?.price ?? 0,
        situation,
        range,
        starve,
      },
      ...list,
    ]);

    const wheel = buildWheel(pool, winner, starve);
    setSlices(wheel.slices);
    setRotation((r) => nextRotation(r, wheel.index, wheel.slices.length));

    timers.current.push(
      setTimeout(() => {
        setResult(final);
        setSpinning(false);
        lastName.current = winner?.name ?? STARVE_LABEL;
      }, SPIN_MS + 150),
    );
  }

  async function pay() {
    if (paying || chargesLeft === 0) return;
    setPaying(true);
    try {
      const res = await chargeCredits();
      if (res.wallet) setWallet(res.wallet);
      if (res.ok) setPayOpen(false);
      else setError(res.message ?? null);
    } catch {
      setError("결제 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setPaying(false);
    }
  }

  // 도파민 모드도 어두운 화면을 쓰므로 굶는다 화면과 같은 다크 스타일을 공유한다.
  const starving = dopamine || result?.kind === "starve";

  let spinLabel = "룰렛 돌리기";
  if (spinning) spinLabel = "두구두구두구...";
  else if (empty) spinLabel = "조건에 맞는 메뉴가 없어요";
  else if (soldOut) spinLabel = "오늘은 여기까지! 내일 다시 만나요";
  else if (needsPayment) spinLabel = `크래딧 충전하고 돌리기 (${won(CHARGE_AMOUNT)}원)`;
  else if (freeLeft === 0) spinLabel = `${won(PAID_ROLL_COST)} 크래딧으로 돌리기`;
  else if (result) spinLabel = "한 번 더 돌리기";

  const chip = (active: boolean) =>
    active
      ? starving
        ? "bg-zinc-100 text-zinc-900"
        : "bg-zinc-900 text-white"
      : starving
        ? "bg-white/10 text-zinc-300 hover:bg-white/20"
        : "bg-black/5 text-zinc-700 hover:bg-black/10";

  const optionCard = `rounded-2xl border px-4 py-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
    starving ? "border-white/10 bg-white/5 hover:bg-white/10" : "border-black/5 bg-[#f8f5f0] hover:bg-white"
  }`;

  return (
    <main
      className={`relative isolate flex min-h-screen flex-col items-center justify-center p-4 transition-colors duration-500 sm:p-6 ${
        dopamine ? "bg-black" : starving ? "bg-zinc-800" : "bg-transparent"
      }`}
    >
      {!starving && <FoodBackdrop />}

      <section
        className={`relative z-10 w-full max-w-xl rounded-[32px] border p-5 text-center transition-colors duration-500 sm:p-10 ${
          dopamine
            ? "border-red-600/50 bg-zinc-950 text-zinc-100 shadow-[0_0_80px_rgba(220,38,38,0.35)]"
            : starving
              ? "border-white/10 bg-zinc-900/80 text-zinc-100 shadow-[0_30px_80px_rgba(0,0,0,0.12)] backdrop-blur-sm"
              : "border-white/70 bg-white/85 text-zinc-900 shadow-[0_30px_80px_rgba(60,40,20,0.25)] backdrop-blur-xl"
        }`}
      >
        <div className="mb-4 flex items-center justify-between gap-2 text-sm">
          <span className="truncate font-semibold">👋 {nickname}님</span>
          <form action={logout}>
            <button
              type="submit"
              disabled={spinning}
              className={`shrink-0 text-zinc-500 underline underline-offset-4 disabled:opacity-50 ${
                starving ? "hover:text-zinc-200" : "hover:text-zinc-900"
              }`}
            >
              로그아웃
            </button>
          </form>
        </div>
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">today&apos;s dinner</p>
        <h1 className="mt-3 text-2xl font-bold leading-snug break-keep sm:text-3xl">
          오늘도 수고한 당신을 위한 저녁 메뉴
        </h1>

        {dopamine && <DopamineFlow onExit={() => setDopamine(false)} />}

        {!dopamine && (
        <ol className="mt-6 flex items-center justify-center gap-2 text-xs font-medium" aria-label="진행 단계">
          {["가격대", "상황", "룰렛"].map((label, i) => {
            const n = (i + 1) as Step;
            const active = step === n;
            const done = step > n;
            return (
              <li key={label} className="flex items-center gap-2">
                {i > 0 && <span className="h-px w-5 bg-zinc-300" aria-hidden="true" />}
                <span
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 ${
                    active ? chip(true) : done ? "text-zinc-500" : "text-zinc-400"
                  }`}
                  aria-current={active ? "step" : undefined}
                >
                  <span>{done ? "✓" : n}</span>
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
        )}

        {!dopamine && step === 1 && (
          <div className="menu-pop mt-6">
            <h2 className="text-lg font-bold">가격대를 골라주세요</h2>
            <p className="mt-1 text-sm text-zinc-500">1인 기준 예상 가격이에요.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {PRICE_RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRange(r.id);
                    setStep(2);
                  }}
                  className={optionCard}
                >
                  <p className="text-base font-bold">{r.label}</p>
                  <p className="mt-1 text-xs text-zinc-500">{r.hint}</p>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setDopamine(true)}
                className="dopamine-glow col-span-2 rounded-2xl border border-red-700 bg-red-600 px-4 py-4 text-center text-white transition hover:-translate-y-0.5 hover:bg-red-500"
              >
                <p className="text-lg font-black">🔥 도파민 🔥</p>
                <p className="mt-1 text-xs text-red-100">전국 랜덤 지역 + 음식, 먹고 인증까지!</p>
              </button>
            </div>
          </div>
        )}

        {!dopamine && step === 2 && (
          <div className="menu-pop mt-6">
            <h2 className="text-lg font-bold">어떤 상황인가요?</h2>
            <p className="mt-1 text-sm text-zinc-500">가격대: {rangeLabel(range)}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SITUATIONS.map((s) => {
                const count = filterMenus(range, s.id, "전체").length;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToWheel(s.id)}
                    disabled={count === 0}
                    className={`${optionCard} disabled:pointer-events-none disabled:opacity-40`}
                  >
                    <p className="text-2xl">{s.emoji}</p>
                    <p className="mt-1 text-sm font-bold">{s.id}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">메뉴 {count}개</p>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="mt-5 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
            >
              ← 가격대 다시 고르기
            </button>
          </div>
        )}

        {!dopamine && step === 3 && (
          <div className="menu-pop mt-6">
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
              <span className={`rounded-full px-3 py-1 ${chip(false)}`}>💰 {rangeLabel(range)}</span>
              <span className={`rounded-full px-3 py-1 ${chip(false)}`}>
                {SITUATIONS.find((s) => s.id === situation)?.emoji} {situation}
              </span>
              <button
                type="button"
                onClick={restart}
                disabled={spinning}
                className="rounded-full px-3 py-1 text-zinc-500 underline underline-offset-4 hover:text-zinc-900 disabled:opacity-50"
              >
                조건 다시 고르기
              </button>
            </div>

            <div
              className={`mt-4 grid grid-cols-3 gap-2 rounded-2xl p-3 text-sm ${starving ? "bg-white/5" : "bg-black/[0.03]"}`}
            >
              <div>
                <p className="text-xs text-zinc-500">무료 남은 횟수</p>
                <p className="mt-1 font-bold">{`${freeLeft} / ${FREE_ROLLS}`}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">유료 남은 횟수</p>
                <p className="mt-1 font-bold">{`${paidLeft} / ${MAX_PAID_ROLLS}`}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">보유 크래딧</p>
                <p className="mt-1 font-bold">{won(wallet.credits)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {(["전체", ...CATEGORIES] as const).map((c) => {
                const count = c === "전체" ? null : countsByCategory[c];
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={spinning || count === 0}
                    onClick={() => changeCategory(c)}
                    className={`rounded-full px-3 py-1.5 text-sm transition disabled:opacity-40 ${chip(category === c)}`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              {empty ? (
                <div className="rounded-3xl bg-black/[0.03] px-4 py-12 text-sm text-zinc-500">
                  이 조건에 맞는 메뉴가 없어요. 카테고리나 가격대를 바꿔보세요.
                </div>
              ) : (
                <Wheel slices={slices} rotation={rotation} />
              )}
            </div>

            <div aria-live="polite">
              {!spinning && result?.kind === "menu" && (
                <div className="menu-pop mt-6 rounded-3xl bg-[#f8f5f0] px-4 py-6">
                  <div className="text-5xl">{result.menu.emoji}</div>
                  <span className="mt-3 inline-block rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
                    {result.menu.category}
                  </span>
                  <p className="mt-3 text-3xl font-extrabold break-keep sm:text-4xl">{result.menu.name}</p>
                  <p className="mt-3 text-lg font-semibold text-orange-600">
                    예상 가격 약 {won(result.menu.price)}원
                    <span className="ml-1 text-xs font-normal text-zinc-500">(1인 기준)</span>
                  </p>
                  <p className="mt-2 text-sm text-zinc-600">{result.comment}</p>
                  <a
                    href={`https://map.naver.com/p/search/${encodeURIComponent(result.menu.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
                  >
                    근처 {result.menu.name} 맛집 찾기
                  </a>
                </div>
              )}

              {!spinning && result?.kind === "starve" && (
                <div className="menu-pop mt-6 rounded-3xl bg-black/30 px-4 py-6">
                  <SkullIcon />
                  <span className="mt-3 inline-block rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-zinc-900">
                    +{won(STARVE_BONUS)} 크래딧 보너스!
                  </span>
                  <p className="mt-3 text-4xl font-extrabold">{STARVE_LABEL}</p>
                  <p className="mt-3 text-lg font-semibold text-zinc-300">예상 가격 0원</p>
                  <p className="mt-2 text-sm text-zinc-400">오늘은 공복의 날… 대신 보너스 크래딧을 드려요.</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={spin}
              disabled={spinning || soldOut || empty}
              className={`mt-6 w-full rounded-full px-6 py-4 text-lg font-semibold transition disabled:opacity-60 ${
                starving ? "bg-zinc-100 text-zinc-900 hover:bg-white" : "bg-zinc-900 text-white hover:bg-zinc-700"
              }`}
            >
              {spinLabel}
            </button>
            {error && (
              <p className="mt-3 text-sm text-red-500" role="alert">
                {error}
              </p>
            )}

            <p className="mt-3 text-xs leading-5 text-zinc-500">
              후보 메뉴 {pool.length}개 · 하루 무료 {FREE_ROLLS}회, 이후 1회당 {won(PAID_ROLL_COST)}원 (최대{" "}
              {MAX_PAID_ROLLS}회 {won(PAID_ROLL_COST * MAX_PAID_ROLLS)}원까지)
              <br />
              횟수는 매일 자정(한국시간)에 다시 채워져요 · 크래딧은 그대로 남아요
              <br />
              굶는다 {Math.round(STARVE_CHANCE * 100)}% 확률 · 당첨 시 {won(STARVE_BONUS)} 크래딧 보너스
            </p>
          </div>
        )}

        {!dopamine && (
        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          disabled={spinning}
          className={`mt-8 w-full rounded-full border px-6 py-3 text-sm font-semibold transition disabled:opacity-50 ${
            starving ? "border-white/20 hover:bg-white/10" : "border-zinc-900/15 hover:bg-black/5"
          }`}
        >
          📜 내 룰렛 기록 보기{history.length > 0 ? ` (${history.length})` : ""}
        </button>
        )}
      </section>

      <Footer dark={starving} />

      {payOpen && (
        <PayModal
          credits={wallet.credits}
          chargesLeft={chargesLeft}
          paying={paying}
          onPay={pay}
          onClose={() => setPayOpen(false)}
        />
      )}

      {historyOpen && (
        <HistoryModal
          history={history}
          onClear={() => {
            setHistory([]);
            clearMyRolls().catch((e) => console.error("룰렛 기록 삭제 실패", e));
          }}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </main>
  );
}
