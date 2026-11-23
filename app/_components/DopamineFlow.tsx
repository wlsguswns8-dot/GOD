"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { REGIONS, dailyDopamine, kstDay, type Region, type RegionFood } from "../regions";
import type { Mission } from "../board";
import { mapSearchUrl } from "../format";
import { spinDopamine } from "../_actions/rolls";
import { SPIN_MS, Wheel, nextRotation } from "./Wheel";
import { PendingBanner } from "./PendingBanner";
import { ShareButtons } from "./ShareButtons";
import { PROOF_BONUS_DAILY_MAX } from "../menus";
import { useLang } from "./LangProvider";

type Stage = "ready" | "spin";
type Pick = { region: Region; food: RegionFood; missionId: number; daily: boolean };

const FOOD_DELAY_MS = 900;

type MemberProps = {
  /** 인증 대기 중인 음식 (일반 룰렛에서 나온 것일 수도 있다) */
  pending: Mission | null;
  onPending: (mission: Mission | null) => void;
  /** 인증샷 올리기 창을 연다 */
  onProof: () => void;
  onSkip: () => void;
  skipping: boolean;
  /** 있으면 "돌아가기" 버튼을 보여준다. 화면에 늘 붙어 있는 도파민 카드에는 없다. */
  onExit?: () => void;
  /** 부모가 인증 대기 띠를 따로 보여줄 때 켠다. */
  hideBanner?: boolean;
  /** 방금 뽑은 음식이 결과로 보이기 시작할 때 부른다. 부모가 같은 음식의 띠를 숨기는 데 쓴다. */
  onReveal?: (missionId: number) => void;
  guest?: undefined;
};

/** 로그인하지 않은 손님. 지역과 음식을 브라우저에서 뽑고 아무것도 저장하지 않는다. */
type GuestProps = { guest: { onLogin: () => void } };

const noop = () => {};

export function DopamineFlow(props: MemberProps | GuestProps) {
  const guest = props.guest ?? null;
  const member = props.guest ? null : props;
  const pending = member?.pending ?? null;
  const onPending = member?.onPending ?? noop;
  const onProof = member?.onProof ?? noop;
  const onSkip = member?.onSkip ?? noop;
  const skipping = member?.skipping ?? false;
  const onExit = member?.onExit ?? null;
  const onReveal = member?.onReveal ?? noop;
  const hideBanner = member?.hideBanner ?? false;
  const { lang, t } = useLang();
  const [stage, setStage] = useState<Stage>("ready");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);
  const [showRegion, setShowRegion] = useState(false);
  const [showFood, setShowFood] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const slices = useMemo(() => REGIONS.map((r) => ({ label: r.short[lang], starve: false })), [lang]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  /** daily 가 true 면 오늘의 도파민. 그날은 누가 돌려도 같은 지역과 음식이 나온다. */
  async function spin(daily = false) {
    if (spinning) return;
    setError(null);
    setSpinning(true);
    setShowRegion(false);
    setShowFood(false);

    if (guest) {
      const today = daily ? dailyDopamine(kstDay()) : null;
      const index = today?.index ?? Math.floor(Math.random() * REGIONS.length);
      const region = REGIONS[index];
      const food = today?.food ?? region.foods[Math.floor(Math.random() * region.foods.length)];
      setPick({ region, food, missionId: -1, daily });
      setRotation((r) => nextRotation(r, index, REGIONS.length));
      timers.current.push(
        setTimeout(() => {
          setSpinning(false);
          setShowRegion(true);
        }, SPIN_MS + 150),
        setTimeout(() => setShowFood(true), SPIN_MS + 150 + FOOD_DELAY_MS),
      );
      return;
    }

    // 지역과 음식은 서버가 뽑고 인증 대기로 남긴다. 대기 중인 음식이 있으면 넘기고 돌린다.
    let res;
    try {
      res = await spinDopamine({ skip: pending?.id ?? null, daily });
    } catch {
      res = null;
    }
    if (!res?.ok) {
      setSpinning(false);
      if (res?.reason === "pending") onPending(res.pending);
      setError(res?.message ?? t("err.network"));
      return;
    }

    const index = Math.max(
      0,
      REGIONS.findIndex((r) => r.id === res.region),
    );
    const region = REGIONS[index];
    const food = region.foods.find((f) => f.name.ko === res.food) ?? region.foods[0];
    const mission = res.mission;
    setPick({ region, food, missionId: mission.id, daily });
    setRotation((r) => nextRotation(r, index, REGIONS.length));
    timers.current.push(
      setTimeout(() => {
        setSpinning(false);
        setShowRegion(true);
        onPending(mission);
        onReveal(mission.id);
      }, SPIN_MS + 150),
      setTimeout(() => setShowFood(true), SPIN_MS + 150 + FOOD_DELAY_MS),
    );
  }

  if (stage === "ready") {
    return (
      <div className="menu-pop mt-8">
        <p className="text-xs font-black uppercase tracking-[0.4em] text-red-500">dopamine mode</p>
        <p className="dopamine-shout mt-4 text-6xl font-black leading-tight text-red-600 break-keep sm:text-7xl">
          {t("dop.ready")}
        </p>
        <p className="mt-5 text-lg font-extrabold text-red-500 break-keep">{t("dop.heart")}</p>
        <p className="mt-2 text-sm font-semibold text-red-300/80 break-keep">{t("dop.desc")}</p>
        <button
          type="button"
          onClick={() => setStage("spin")}
          className="dopamine-glow mt-8 w-full animate-pulse rounded-full bg-red-600 px-6 py-5 text-2xl font-black text-white transition hover:scale-[1.02] hover:bg-red-500"
        >
          {t("dop.go")}
        </button>
        {onExit && (
          <button
            type="button"
            onClick={onExit}
            className="mt-4 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-300"
          >
            {t("dop.scared")}
          </button>
        )}
      </div>
    );
  }

  const revealed = showFood && pick;
  // 방금 뽑은 음식이 아직 인증 대기면 결과 아래에서 인증하게 하고, 다른 음식이 대기 중이면 띠로 알린다.
  const pickPending = !!pick && pending?.id === pick.missionId;
  const showBanner = !hideBanner && !!pending && !spinning && !(pickPending && showRegion);

  return (
    <div className="menu-pop mt-6">
      <h2 className="text-2xl font-black text-red-500">{t("dop.wheelTitle")}</h2>
      <p className="mt-1 text-sm text-zinc-400">{t("dop.wheelSub")}</p>

      {showBanner && pending && <PendingBanner mission={pending} busy={skipping} onProof={onProof} onSkip={onSkip} />}

      <div className="mt-6 rounded-full bg-red-600/10 p-2">
        <Wheel slices={slices} rotation={rotation} pointerClassName="border-t-red-500" />
      </div>

      <div aria-live="polite">
        {showRegion && pick && (
          <div className="menu-pop mt-6 rounded-3xl border border-red-600/40 bg-red-950/60 px-4 py-6">
            {pick.daily && (
              <p className="mb-3 inline-block rounded-full bg-bulb px-3 py-1 text-xs font-bold text-night">
                {t("daily.badge")}
              </p>
            )}
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-400">{t("dop.region")}</p>
            <p className="dopamine-shout mt-2 text-4xl font-black text-red-500 break-keep">
              📍 {pick.region.name[lang]}
            </p>
            {showFood ? (
              <div className="menu-pop mt-5 rounded-2xl bg-white/5 px-4 py-5">
                <p className="text-5xl">{pick.food.emoji}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.3em] text-zinc-400">{t("dop.mustEat")}</p>
                <p className="mt-1 text-3xl font-extrabold text-white break-keep">{pick.food.name[lang]}</p>
                {lang !== "ko" && (
                  <p lang="ko" className="mt-2 text-lg font-bold text-red-200">
                    {pick.food.name.ko}
                  </p>
                )}
                <a
                  href={mapSearchUrl(`${pick.region.id} ${pick.food.name.ko}`, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-sm text-zinc-400 underline underline-offset-4 hover:text-white"
                >
                  {t("dop.find", { region: pick.region.short[lang], food: pick.food.name[lang] })}
                </a>
                <ShareButtons
                  query={{ r: pick.region.id, f: pick.food.name.ko, ...(pick.daily ? { d: "1" } : {}) }}
                  emoji={pick.food.emoji}
                  label={pick.food.name[lang]}
                  koName={pick.food.name.ko}
                  sub={pick.region.name[lang]}
                  daily={pick.daily}
                />
              </div>
            ) : (
              <p className="mt-5 animate-pulse text-lg font-bold text-red-300">{t("dop.picking")}</p>
            )}
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-300">
          {error}
        </p>
      )}

      {revealed && pickPending ? (
        <>
          <button
            type="button"
            onClick={onProof}
            className="dopamine-glow mt-6 w-full rounded-full bg-red-600 px-6 py-4 text-lg font-black text-white transition hover:bg-red-500"
          >
            {t("dop.toProof")}
          </button>
          <p className="mt-2 text-sm font-bold text-bulb">{t("proof.bonusHint", { max: PROOF_BONUS_DAILY_MAX })}</p>
          <button
            type="button"
            onClick={() => spin()}
            disabled={spinning || skipping}
            className="mt-3 w-full rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 disabled:opacity-50"
          >
            {t("dop.skipSpin")}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => spin()}
          disabled={spinning || skipping || (showRegion && !showFood)}
          className="dopamine-glow mt-6 w-full rounded-full bg-red-600 px-6 py-4 text-lg font-black text-white transition hover:bg-red-500 disabled:opacity-60"
        >
          {spinning || (showRegion && !showFood)
            ? `${t("spin.spinning")} 🔥`
            : pending
              ? t("dop.skipSpin")
              : revealed
                ? t("dop.more")
                : t("dop.spin")}
        </button>
      )}

      <button
        type="button"
        onClick={() => spin(true)}
        disabled={spinning || skipping || (showRegion && !showFood)}
        className="mt-3 w-full rounded-full border border-bulb/60 px-6 py-3 text-sm font-bold text-bulb transition hover:bg-bulb/10 disabled:opacity-50"
      >
        {t("daily.button")}
      </button>
      <p className="mt-1.5 text-xs text-zinc-500 break-keep">{t("daily.hint")}</p>

      {guest && revealed && (
        <>
          <button
            type="button"
            onClick={guest.onLogin}
            className="mt-3 w-full rounded-full border border-red-400/60 px-6 py-3 text-sm font-bold text-red-200 transition hover:bg-red-500/15"
          >
            {t("dop.guestProof")}
          </button>
          <p className="mt-2 text-xs text-zinc-500">{t("dop.guestNote")}</p>
        </>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
        <Link href="/board" className="font-semibold text-red-300 underline underline-offset-4 hover:text-white">
          {t("dop.board")}
        </Link>
        {onExit && (
          <button
            type="button"
            onClick={onExit}
            disabled={spinning}
            className="text-zinc-500 underline underline-offset-4 hover:text-zinc-300 disabled:opacity-50"
          >
            {t("dop.homeBack")}
          </button>
        )}
      </div>
    </div>
  );
}
