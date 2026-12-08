"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CATEGORIES,
  CATEGORY_LABEL,
  COMMENTS,
  FREE_ROLLS,
  PROOF_BONUS_DAILY_MAX,
  PRICE_RANGES,
  SITUATIONS,
  STARVE_BONUS_ROLLS,
  STARVE_CHANCE,
  filterMenus,
  findMenu,
  type Category,
  type Menu,
  type PriceRange,
  type Situation,
} from "../menus";
import { mapSearchUrl, priceText, rangeLabel } from "../format";
import { WhoPays } from "./WhoPays";
import { FriendsPay } from "./FriendsPay";
import { ShareButtons } from "./ShareButtons";
import { RegionStamps } from "./RegionStamps";
import { TripCard } from "./TripCard";
import { ModeBar, ModePicker, useHomeMode } from "./HomeModes";
import { AvoidPanel, AvoidThis, useAvoid } from "./AvoidFoods";
import { withoutAvoided } from "../food-filter";
import { NearbyPlaces } from "./NearbyPlaces";
import { useRouter } from "next/navigation";
import type { L10n } from "../i18n";
import type { HistoryEntry, Wallet } from "../account";
import type { Mission } from "../board";
import { clearMyRolls, skipMission, spinRoll } from "../_actions/rolls";
import { logout } from "../_actions/auth";
import { SPIN_MS, Wheel, nextRotation, type WheelSlice } from "./Wheel";
import { SkullIcon } from "./SkullIcon";
import { HistoryModal } from "./HistoryModal";
import { DopamineFlow } from "./DopamineFlow";
import { Footer } from "./Footer";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Tarp } from "./Tarp";
import { useLang } from "./LangProvider";
import { PendingBanner } from "./PendingBanner";
import { ProofModal } from "./ProofModal";
import { AccountModal } from "./AccountModal";

type Result = { kind: "menu"; menu: Menu; comment: L10n; missionId: number } | { kind: "starve" };
type Step = 1 | 2 | 3;
/** 룰렛 한 칸. null 은 "굶는다" 칸이다. 이름은 그릴 때 언어에 맞춰 붙인다. */
type WheelItem = Menu | null;

// DB 기록에는 언어와 상관없이 한국어 이름으로 남긴다.
const STARVE_RECORD = "굶는다";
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
  const items: WheelItem[] = others.slice(0, winner ? size - 1 : size);
  const index = Math.floor(Math.random() * (items.length + (winner ? 1 : 0)));
  if (winner) items.splice(index, 0, winner);
  if (starve) {
    const i = Math.floor(Math.random() * items.length);
    items[i] = null;
    return { items, index: i };
  }
  return { items, index };
}

type Props = {
  nickname: string;
  /** 서버에서 불러온 이 회원의 룰렛 기록 (최신순) */
  initialHistory: HistoryEntry[];
  /** 서버에서 불러온 이 회원의 오늘 무료 횟수와 보너스 */
  initialWallet: Wallet;
  /** 인증 대기 중인 음식. 인증하거나 넘기기 전에는 다음 룰렛을 돌릴 수 없다. */
  initialPending: Mission | null;
  /** 비밀번호 찾기용 이메일. 예전 회원은 없을 수 있다. */
  initialEmail: string | null;
  /** 지역 정복 도장판. 인증샷을 올린 지역들. 인증샷을 올리면 서버에서 다시 받아 온다. */
  stamps: string[];
  /** 오늘 남은 랜덤 맛 여행 횟수 */
  dopamineLeft: number;
  /** 한국 시간 오늘. 여행 룰렛의 기본 출발일에 쓴다. */
  today: string;
};

export function RouletteApp({ nickname, initialHistory, initialWallet, initialPending, initialEmail, stamps, dopamineLeft, today }: Props) {
  const router = useRouter();
  const { lang, t } = useLang();
  const [wallet, setWallet] = useState(initialWallet);
  const [history, setHistory] = useState(initialHistory);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState<Step>(1);
  const [range, setRange] = useState<PriceRange>("any");
  const [situation, setSituation] = useState<Situation>("저녁");
  const [category, setCategory] = useState<Category | "전체">("전체");
  const [wheel, setWheel] = useState<WheelItem[]>([]);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [pending, setPending] = useState(initialPending);
  // 도파민 카드가 결과로 보여주고 있는 인증 대기 음식. 이 음식은 위쪽 띠로 또 알리지 않는다.
  const [dopRevealed, setDopRevealed] = useState<number | null>(null);
  // 인증샷 창이 다루는 음식. 글이 올라가면 인증 대기는 바로 풀리지만 완료 화면은 남아 있어야 해서 따로 둔다.
  const [proofMission, setProofMission] = useState<Mission | null>(null);
  const [skipping, setSkipping] = useState(false);
  const [email, setEmail] = useState(initialEmail);
  const [accountOpen, setAccountOpen] = useState(false);
  const [homeMode, setHomeMode] = useHomeMode(true);
  // 못 먹는 음식은 바퀴에서도, 서버에서 뽑을 때도 뺀다.
  const avoid = useAvoid();
  const menusFor = useCallback(
    (r: PriceRange, s: Situation, c: Category | "전체") =>
      withoutAvoided(filterMenus(r, s, c), (m) => ({ ko: m.name, en: m.label.en }), avoid),
    [avoid],
  );
  const lastName = useRef<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  // 로그인 전에 여행 일정을 짜 두고 로그인하러 왔으면, 로그인 뒤 바로 그 일정으로 돌려보낸다.
  useEffect(() => {
    try {
      if (localStorage.getItem("trip-draft")) router.replace("/trip");
    } catch {
      // 저장소를 못 쓰면 남긴 일정도 없다.
    }
  }, [router]);

  const slices = useMemo<WheelSlice[]>(
    () => wheel.map((m) => (m ? { label: m.label[lang], starve: false } : { label: t("starve"), starve: true })),
    [wheel, lang, t],
  );

  const pool = useMemo(() => menusFor(range, situation, category), [range, situation, category, menusFor]);
  const countsByCategory = useMemo(() => {
    const all = menusFor(range, situation, "전체");
    return Object.fromEntries(CATEGORIES.map((c) => [c, all.filter((m) => m.category === c).length])) as Record<
      Category,
      number
    >;
  }, [range, situation, menusFor]);

  // 룰렛 화면에서 못 먹는 음식을 바꾸면 바퀴도 다시 채운다. 결과를 보는 중이면 그대로 둔다.
  useEffect(() => {
    if (step !== 3 || spinning || result) return;
    setWheel(buildWheel(menusFor(range, situation, category), null, false).items);
    // 빼기 설정이 바뀔 때만 다시 채운다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menusFor]);

  const freeLeft = Math.max(0, FREE_ROLLS - wallet.freeUsed);
  // 무료 → 인증 보너스 순서로 쓴다. 둘 다 없으면 오늘은 끝.
  const soldOut = freeLeft === 0 && wallet.bonus === 0;
  const empty = pool.length === 0;

  // 고르는 순서: 상황(언제·누구와) → 가격대 → 룰렛
  function pickSituation(next: Situation) {
    setSituation(next);
    setStep(2);
  }

  function goToWheel(nextRange: PriceRange) {
    setRange(nextRange);
    setCategory("전체");
    setResult(null);
    setWheel(buildWheel(menusFor(nextRange, situation, "전체"), null, false).items);
    setStep(3);
  }

  function changeCategory(c: Category | "전체") {
    setCategory(c);
    setResult(null);
    setWheel(buildWheel(menusFor(range, situation, c), null, false).items);
  }

  function restart() {
    setResult(null);
    setStep(1);
  }

  /** 간판을 누르면 가격대 고르기부터 다시. 룰렛이 도는 중이면 결과를 기다린다. 인증 대기는 서버에 남아 띠로 다시 보인다. */
  function goHome() {
    if (spinning) return;
    restart();
    setCategory("전체");
    setHomeMode(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function spin() {
    if (spinning || soldOut || empty) return;
    setSpinning(true);
    setResult(null);
    setError(null);

    // 횟수 차감과 결과 뽑기는 서버가 한다. 기록도 서버가 바로 저장해서 새로고침으로 되돌릴 수 없다.
    let res;
    try {
      // 인증 대기 중인 음식이 있으면 "넘기고 다시 돌리기"다.
      res = await spinRoll({ range, situation, category, exclude: lastName.current, skip: pending?.id ?? null, avoid });
    } catch {
      res = null;
    }
    if (!res?.ok) {
      setSpinning(false);
      if (res?.wallet) setWallet(res.wallet);
      // 다른 창에서 돌린 룰렛이 인증 대기 중이면 그걸 보여준다.
      if (res?.reason === "pending") setPending(res.pending);
      setError(res?.message ?? t("err.network"));
      return;
    }

    setWallet(res.wallet);
    const starve = res.starve;
    const winner = res.starve ? null : (pool.find((m) => m.name === res.menuName) ?? findMenu(res.menuName)!);
    const mission = res.mission;
    const final: Result =
      winner && mission
        ? { kind: "menu", menu: winner, comment: pickRandom(COMMENTS), missionId: mission.id }
        : { kind: "starve" };
    setHistory((list) => [
      {
        at: Date.now(),
        name: winner?.name ?? STARVE_RECORD,
        category: winner?.category ?? null,
        price: winner?.price ?? 0,
        situation,
        range,
        starve,
      },
      ...list,
    ]);

    const next = buildWheel(pool, winner, starve);
    setWheel(next.items);
    setRotation((r) => nextRotation(r, next.index, next.items.length));

    timers.current.push(
      setTimeout(() => {
        setResult(final);
        setPending(mission);
        setSpinning(false);
        lastName.current = winner?.name ?? STARVE_RECORD;
      }, SPIN_MS + 150),
    );
  }

  async function skipPending() {
    if (!pending || skipping) return;
    setSkipping(true);
    setError(null);
    try {
      await skipMission(pending.id);
      setPending(null);
    } catch {
      setError(t("err.network"));
    } finally {
      setSkipping(false);
    }
  }

  // 굶는다가 나오면 천막 알전구가 꺼진다.
  const lightsOut = homeMode === "menu" && result?.kind === "starve";
  const situationLabel = SITUATIONS.find((s) => s.id === situation);
  // 방금 나온 결과가 인증 대기 음식이면 결과 쪽지 안에서 인증하게 하고, 아니면 위에 띠로 알린다.
  // 메뉴 룰렛 화면을 닫았으면 그 안의 결과는 안 보이니 띠로 알린다.
  const pendingInResult = homeMode === "menu" && result?.kind === "menu" && result.missionId === pending?.id;
  const showBanner = !!pending && !spinning && !pendingInResult && (homeMode !== "dop" || pending.id !== dopRevealed);

  let spinLabel = t("spin.go");
  if (spinning) spinLabel = t("spin.spinning");
  else if (empty) spinLabel = t("err.noMenu");
  else if (soldOut) spinLabel = t("err.soldOut");
  else if (pending) spinLabel = t("mission.skipSpin");
  else if (freeLeft === 0 && wallet.bonus > 0) spinLabel = t("spin.bonus", { n: wallet.bonus });
  else if (result) spinLabel = t("spin.again");

  const chip = (active: boolean) =>
    active ? "bg-bulb text-night font-bold" : "bg-white/10 text-chalk/80 hover:bg-white/15";

  // 메뉴판에 분필로 칸을 그어 놓은 느낌의 선택지
  const optionCard =
    "rounded-2xl border-2 border-dashed border-chalk/25 px-4 py-4 text-left transition hover:border-bulb hover:bg-white/[0.04]";
  const quietLink = "text-sm text-chalk/60 underline underline-offset-4 hover:text-chalk disabled:opacity-50";

  return (
    <main className="relative isolate flex min-h-screen flex-col items-center pb-10">
      <Tarp lightsOut={lightsOut} onHome={goHome} />
      <LanguageSwitcher dark />

      {/* 내 정보는 한 줄로 작게. 화면의 주인공은 아래 도파민 룰렛이다. */}
      <section className="relative z-10 mx-4 mt-6 w-[calc(100%-2rem)] max-w-xl rounded-2xl border-4 border-[#0f2a20] bg-board px-4 py-3 text-chalk shadow-[0_16px_30px_rgba(0,0,0,0.35)]">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="truncate font-semibold">{t("app.hello", { name: nickname })}</span>
          <div className="flex shrink-0 items-center gap-3">
            <button type="button" onClick={() => setAccountOpen(true)} className={quietLink}>
              {t("acct.open")}
            </button>
            <form action={logout}>
              <button type="submit" disabled={spinning} className={quietLink}>
                {t("app.logout")}
              </button>
            </form>
          </div>
        </div>
        {!email && (
          <p className="mt-2 rounded-xl bg-black/20 px-3 py-2 text-xs break-keep text-chalk/75">
            {t("acct.nudge")}{" "}
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="font-bold text-bulb underline underline-offset-2"
            >
              {t("acct.nudgeButton")}
            </button>
          </p>
        )}
        {showBanner && pending && (
          <PendingBanner
            mission={pending}
            busy={skipping}
            onProof={() => setProofMission(pending)}
            onSkip={skipPending}
          />
        )}
      </section>

      {/* 첫 화면은 도파민과 여행 룰렛 중 하나를 고르고, 고른 화면만 보여 준다. 로그인 전과 같다. */}
      {!homeMode && <ModePicker withMenu onPick={setHomeMode} />}
      {homeMode && <ModeBar withMenu mode={homeMode} onMode={setHomeMode} />}
      {homeMode === "trip" && (
        <div className="relative z-10 mx-4 mt-3 w-[calc(100%-2rem)] max-w-xl">
          <TripCard today={today} />
        </div>
      )}
      {homeMode === "dop" && (
        <>
        <section className="relative z-10 mx-4 mt-3 w-[calc(100%-2rem)] max-w-xl rounded-[28px] border border-red-600/50 bg-zinc-950 p-5 text-center text-zinc-100 shadow-[0_0_80px_rgba(220,38,38,0.35)] sm:p-8">
          <DopamineFlow
            pending={pending}
            onPending={setPending}
            onProof={() => setProofMission(pending)}
            onSkip={skipPending}
            skipping={skipping}
            hideBanner
            onReveal={setDopRevealed}
            initialLeft={dopamineLeft}
          />
        </section>
        </>
      )}
      {homeMode === "menu" && (
        <>
      <section className="relative z-10 mx-4 mt-3 w-[calc(100%-2rem)] max-w-xl rounded-[28px] border-[6px] border-[#0f2a20] bg-board p-5 text-center text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] sm:p-8">
        <h2 className="font-display text-2xl">{t("app.subTitle")}</h2>
        <p className="mt-1 font-hand text-2xl leading-tight text-bulb break-keep">{t("app.heading")}</p>

        <ol className="mt-5 flex items-center justify-center gap-2 text-xs font-medium" aria-label={t("app.steps")}>
          {(["step.situation", "step.price", "step.roulette"] as const).map((key, i) => {
            const n = (i + 1) as Step;
            const active = step === n;
            const done = step > n;
            return (
              <li key={key} className="flex items-center gap-2">
                {i > 0 && <span className="h-px w-4 bg-chalk/25 sm:w-5" aria-hidden="true" />}
                <span
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 ${
                    active ? chip(true) : done ? "text-chalk/70" : "text-chalk/40"
                  }`}
                  aria-current={active ? "step" : undefined}
                >
                  <span>{done ? "✓" : n}</span>
                  {t(key)}
                </span>
              </li>
            );
          })}
        </ol>

        {step === 1 && (
          <div className="menu-pop mt-6">
            <h3 className="font-display text-xl">{t("app.pickSituation")}</h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SITUATIONS.map((s) => (
                <button key={s.id} type="button" onClick={() => pickSituation(s.id)} className={optionCard}>
                  <p className="text-2xl">{s.emoji}</p>
                  <p className="mt-1 font-display text-base">{s.label[lang]}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="menu-pop mt-6">
            <h3 className="font-display text-xl">{t("app.pickPrice")}</h3>
            <p className="mt-1 text-sm text-chalk/60">
              {t("app.situationIs", { emoji: situationLabel?.emoji ?? "", label: situationLabel?.label[lang] ?? "" })} ·{" "}
              {t("app.perPerson")}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {PRICE_RANGES.map((r) => {
                const count = menusFor(r.id, situation, "전체").length;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => goToWheel(r.id)}
                    disabled={count === 0}
                    className={`${optionCard} disabled:pointer-events-none disabled:opacity-35`}
                  >
                    <p className="font-display text-lg leading-tight">{r.label[lang]}</p>
                    <p className="mt-1 font-hand text-xl leading-none text-bulb/90">{r.hint[lang]}</p>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={() => setStep(1)} className={`mt-5 ${quietLink}`}>
              {t("app.reSituation")}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="menu-pop mt-6">
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
              <span className={`rounded-full px-3 py-1 ${chip(false)}`}>💰 {rangeLabel(range, lang)}</span>
              <span className={`rounded-full px-3 py-1 ${chip(false)}`}>
                {situationLabel?.emoji} {situationLabel?.label[lang]}
              </span>
              <button type="button" onClick={restart} disabled={spinning} className={`px-3 py-1 ${quietLink}`}>
                {t("app.restart")}
              </button>
            </div>
            <AvoidPanel />

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-black/20 p-3 text-sm">
              <div>
                <p className="text-xs text-chalk/55">{t("app.freeLeft")}</p>
                <p className="mt-1 font-bold">{`${freeLeft} / ${FREE_ROLLS}`}</p>
              </div>
              <div>
                <p className="text-xs text-bulb/80">{t("app.bonusLeft")}</p>
                <p className="mt-1 font-bold text-bulb">{wallet.bonus}</p>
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
                    className={`rounded-full px-3 py-1.5 text-sm transition disabled:opacity-35 ${chip(category === c)}`}
                  >
                    {CATEGORY_LABEL[c][lang]}
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              {empty ? (
                <div className="rounded-3xl bg-black/20 px-4 py-12 text-sm text-chalk/60">{t("app.empty")}</div>
              ) : (
                <Wheel slices={slices} rotation={rotation} />
              )}
            </div>

            <div aria-live="polite">
              {!spinning && result?.kind === "menu" && (
                // 주문서 쪽지처럼 메뉴판 위에 살짝 기울여 붙인다.
                <div className="menu-pop mx-auto mt-6 max-w-sm -rotate-1 rounded-md bg-chalk px-4 py-6 text-night shadow-[0_14px_30px_rgba(0,0,0,0.35)]">
                  <div className="text-5xl">{result.menu.emoji}</div>
                  <span className="mt-3 inline-block rounded-full bg-night px-3 py-1 text-xs font-medium text-chalk">
                    {CATEGORY_LABEL[result.menu.category][lang]}
                  </span>
                  <p className="mt-3 font-display text-4xl leading-tight break-keep sm:text-5xl">
                    {result.menu.label[lang]}
                  </p>
                  {lang !== "ko" && (
                    // 외국인이 식당에서 그대로 보여줄 수 있게 한국어 이름을 크게 함께 보여준다.
                    <div className="mx-auto mt-3 inline-block rounded-xl border-2 border-dashed border-night/25 px-4 py-2">
                      <p className="text-[11px] text-night/60">{t("app.showStaff")}</p>
                      <p lang="ko" className="font-display text-2xl">
                        {result.menu.name}
                      </p>
                    </div>
                  )}
                  <p className="mt-3 text-lg font-bold text-tarp">
                    {t("app.estPrice", { price: priceText(result.menu.price, lang) })}
                    <span className="ml-1 text-xs font-normal text-night/55">{t("app.perPersonShort")}</span>
                  </p>
                  <p className="mt-2 font-hand text-2xl leading-tight text-night/80">{result.comment[lang]}</p>
                  <a
                    href={mapSearchUrl(result.menu.name, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm text-night/60 underline underline-offset-4 hover:text-night"
                  >
                    {t("app.findNearby", { name: result.menu.label[lang] })}
                  </a>
                  <AvoidThis name={result.menu.name} className="mt-1 text-night/60" />
                  <NearbyPlaces key={result.missionId} query={result.menu.name} nearMe tone="light" />
                  <ShareButtons
                    query={{ m: result.menu.name }}
                    emoji={result.menu.emoji}
                    label={result.menu.label[lang]}
                    koName={result.menu.name}
                    tone="light"
                  />
                  {situation === "데이트" && <WhoPays key={result.missionId} />}
                  {situation === "친구와 먹기" && <FriendsPay key={result.missionId} />}
                  {pendingInResult && (
                    <button
                      type="button"
                      onClick={() => setProofMission(pending)}
                      className="stool-button mt-4 block w-full rounded-xl bg-stool px-4 pt-2.5 pb-3.5 font-display text-lg text-white hover:brightness-110"
                    >
                      {t("mission.proof")}
                    </button>
                  )}
                  {pendingInResult && (
                    <p className="mt-2 text-sm font-bold text-tarp">
                      {t("proof.bonusHint", { max: PROOF_BONUS_DAILY_MAX })}
                    </p>
                  )}
                </div>
              )}

              {!spinning && result?.kind === "starve" && (
                <div className="menu-pop mt-6 rounded-3xl bg-black/40 px-4 py-6">
                  <SkullIcon />
                  <span className="mt-3 inline-block rounded-full bg-bulb px-3 py-1 text-xs font-bold text-night">
                    {t("app.starveBonus", { n: STARVE_BONUS_ROLLS })}
                  </span>
                  <p className="mt-3 font-display text-5xl">{t("starve")}</p>
                  <p className="mt-3 text-lg font-semibold text-chalk/80">{t("app.zeroPrice")}</p>
                  <p className="mt-2 text-sm text-chalk/60">{t("app.starveText")}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={spin}
              disabled={spinning || soldOut || empty}
              className="stool-button mt-6 w-full rounded-2xl bg-stool px-6 pt-3.5 pb-4.5 font-display text-2xl text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {spinLabel}
            </button>
            {error && (
              <p className="mt-3 text-sm text-red-300" role="alert">
                {error}
              </p>
            )}

            <p className="mt-3 text-xs leading-5 text-chalk/55">
              {t("app.footnote1", { count: pool.length, free: FREE_ROLLS, max: PROOF_BONUS_DAILY_MAX })}
              <br />
              {t("app.footnote2")}
              <br />
              {t("app.footnote3", { pct: Math.round(STARVE_CHANCE * 100), n: STARVE_BONUS_ROLLS })}
            </p>
          </div>
        )}

        <div className="mt-8 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            disabled={spinning}
            className="w-full rounded-2xl border-2 border-chalk/25 px-4 py-3 text-sm font-semibold transition hover:border-chalk/60 hover:bg-white/5 disabled:opacity-50"
          >
            {t("app.history")}
            {history.length > 0 ? ` (${history.length})` : ""}
          </button>
          <Link
            href="/board"
            className="w-full rounded-2xl border-2 border-bulb/60 px-4 py-3 text-sm font-semibold text-bulb transition hover:border-bulb hover:bg-white/5"
          >
            {t("board.open")}
          </Link>
        </div>
      </section>
        </>
      )}
      {(homeMode === "dop" || homeMode === "menu") && <RegionStamps stamped={stamps} />}

      <Footer />

      {proofMission && (
        <ProofModal
          mission={proofMission}
          onPosted={(bonus) => {
            setPending(null);
            if (bonus) setWallet((w) => ({ ...w, bonus: w.bonus + 1 }));
            // 도장판에 새 지역이 찍히도록 서버 값을 다시 받아 온다.
            router.refresh();
          }}
          onClose={() => setProofMission(null)}
        />
      )}

      {accountOpen && <AccountModal email={email} onSaved={setEmail} onClose={() => setAccountOpen(false)} />}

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
