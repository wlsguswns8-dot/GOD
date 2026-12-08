"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  DOPAMINE_DAILY,
  RADIUS_OPTIONS,
  REGIONS,
  dailyDopamine,
  kstDay,
  nearbyRegions,
  type Radius,
  type Region,
  type RegionFood,
} from "../regions";
import type { Mission } from "../board";
import { mapSearchUrl } from "../format";
import { spinDopamine } from "../_actions/rolls";
import { SPIN_MS, Wheel, nextRotation } from "./Wheel";
import { PendingBanner } from "./PendingBanner";
import { ShareButtons } from "./ShareButtons";
import { PROOF_BONUS_DAILY_MAX } from "../menus";
import { withoutAvoided, type Avoid } from "../food-filter";
import { useLang } from "./LangProvider";
import { AvoidPanel, AvoidThis, useAvoid } from "./AvoidFoods";
import { RecentPicks, rememberPick } from "./RecentPicks";
import { NearbyPlaces } from "./NearbyPlaces";
import { DexButton } from "./FoodDex";

/** 못 먹는 음식을 빼고도 먹을 게 남는 지역만. 다 빠지면 원래 목록을 쓴다. */
function allowedRegions(list: Region[], avoid: Avoid) {
  const ok = list.filter((r) => withoutAvoided(r.foods, (f) => f.name, avoid).length > 0);
  return ok.length > 0 ? ok : list;
}

/** 이 지역에서 먹을 수 있는 음식. 다 빠지면 원래 목록을 쓴다. */
function allowedFoods(region: Region, avoid: Avoid) {
  const ok = withoutAvoided(region.foods, (f) => f.name, avoid);
  return ok.length > 0 ? ok : region.foods;
}

type Stage = "ready" | "spin";
type Pick = { region: Region; food: RegionFood; missionId: number; daily: boolean };

const FOOD_DELAY_MS = 900;
/** 첫 화면에서 룰렛 화면으로 넘어간 뒤, 바퀴가 그려지고 나서 돌리도록 잠깐 기다린다. */
const AUTO_SPIN_DELAY_MS = 80;

/** 손님은 서버에 기록이 없어서 브라우저에 오늘 돌린 횟수만 적어 둔다. */
const GUEST_KEY = "dopamine-guest";

function readGuestUsed() {
  try {
    const saved = JSON.parse(localStorage.getItem(GUEST_KEY) ?? "null") as { day: string; used: number } | null;
    return saved?.day === kstDay() ? saved.used : 0;
  } catch {
    return 0;
  }
}

function writeGuestUsed(used: number) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify({ day: kstDay(), used }));
  } catch {
    // 저장이 막힌 브라우저면 횟수를 기억하지 못한다. 손님 제한은 안내용이라 그대로 둔다.
  }
  window.dispatchEvent(new Event(GUEST_KEY));
}

/** 다른 탭에서 돌리거나 이 화면에서 돌리면 손님 횟수를 다시 읽는다. */
function subscribeGuest(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(GUEST_KEY, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(GUEST_KEY, onChange);
  };
}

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
  /** 오늘 남은 횟수 (서버에서 센 값) */
  initialLeft: number;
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

  // 오늘 남은 기회. 회원은 서버가 센 값, 손님은 브라우저에 적어 둔 값(서버에서 그릴 때는 0번 쓴 것으로 본다).
  const [memberLeft, setLeft] = useState(member ? member.initialLeft : DOPAMINE_DAILY);
  const guestUsed = useSyncExternalStore(subscribeGuest, readGuestUsed, () => 0);
  const left = guest ? Math.max(0, DOPAMINE_DAILY - guestUsed) : memberLeft;

  // 내 위치 근처만 돌리기. 위치는 이 화면에서 가까운 시·도를 고르는 데만 쓰고 서버로 보내거나 저장하지 않는다.
  const [radius, setRadius] = useState<Radius>(0);
  const [pos, setPos] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState(false);
  const avoid = useAvoid();
  const pool = useMemo(
    () => allowedRegions(pos && radius !== 0 ? nearbyRegions(pos, radius) : REGIONS, avoid),
    [pos, radius, avoid],
  );
  // 바퀴에 보이는 지역. 오늘의 도파민은 전국에서 하나라 그때만 전국 바퀴로 돌린다.
  const [wheelRegions, setWheelRegions] = useState<Region[]>(REGIONS);

  const slices = useMemo(() => wheelRegions.map((r) => ({ label: r.short[lang], starve: false })), [wheelRegions, lang]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  function applyPool(next: Region[]) {
    if (!spinning) setWheelRegions(allowedRegions(next, avoid));
  }

  function chooseRadius(next: Radius) {
    setLocError(false);
    if (next === 0) {
      setRadius(0);
      applyPool(REGIONS);
      return;
    }
    if (pos) {
      setRadius(next);
      applyPool(nearbyRegions(pos, next));
      return;
    }
    if (!("geolocation" in navigator)) {
      setLocError(true);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const here: [number, number] = [p.coords.latitude, p.coords.longitude];
        setLocating(false);
        setPos(here);
        setRadius(next);
        applyPool(nearbyRegions(here, next));
      },
      () => {
        setLocating(false);
        setLocError(true);
        setRadius(0);
        applyPool(REGIONS);
      },
      { maximumAge: 10 * 60 * 1000, timeout: 10000 },
    );
  }

  /** 첫 화면의 큰 버튼. 룰렛 화면으로 넘어가면서 바로 돌린다. */
  function go() {
    setStage("spin");
    if (left > 0) timers.current.push(setTimeout(() => spin(), AUTO_SPIN_DELAY_MS));
  }

  /** daily 가 true 면 오늘의 도파민. 그날은 누가 돌려도 같은 지역과 음식이 나오고 기회를 쓰지 않는다. */
  async function spin(daily = false) {
    if (spinning) return;
    if (!daily && left <= 0) {
      setError(t("dop.limitReached", { n: DOPAMINE_DAILY }));
      return;
    }
    setError(null);
    setSpinning(true);
    setShowRegion(false);
    setShowFood(false);
    const list = daily ? REGIONS : pool;
    setWheelRegions(list);

    if (guest) {
      const today = daily ? dailyDopamine(kstDay()) : null;
      const region = today?.region ?? list[Math.floor(Math.random() * list.length)];
      const index = list.indexOf(region);
      const foods = allowedFoods(region, avoid);
      const food = today?.food ?? foods[Math.floor(Math.random() * foods.length)];
      if (!daily) writeGuestUsed(readGuestUsed() + 1);
      rememberPick(region.id, food.name.ko);
      setPick({ region, food, missionId: -1, daily });
      setRotation((r) => nextRotation(r, index, list.length));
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
      res = await spinDopamine({
        skip: pending?.id ?? null,
        daily,
        regions: list.length < REGIONS.length ? list.map((r) => r.id) : undefined,
        avoid,
      });
    } catch {
      res = null;
    }
    if (!res?.ok) {
      setSpinning(false);
      if (res?.reason === "pending") onPending(res.pending);
      if (res?.reason === "limit") setLeft(0);
      setError(res?.message ?? t("err.network"));
      return;
    }

    const index = Math.max(
      0,
      list.findIndex((r) => r.id === res.region),
    );
    const region = list[index];
    const food = region.foods.find((f) => f.name.ko === res.food) ?? region.foods[0];
    const mission = res.mission;
    rememberPick(region.id, food.name.ko);
    setLeft(res.left);
    setPick({ region, food, missionId: mission.id, daily });
    setRotation((r) => nextRotation(r, index, list.length));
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
        <p className="text-xs font-black uppercase tracking-[0.4em] text-bulb">random food trip</p>
        {/* 어두운 바탕에서도 또렷하게: 흰 글씨에 빨간 빛을 두른다. */}
        <p className="dopamine-shout mt-4 text-6xl font-black leading-tight text-white break-keep sm:text-7xl">
          {t("dop.ready")}
        </p>
        <p className="mt-5 text-lg font-extrabold text-bulb break-keep">{t("dop.heart")}</p>
        <p className="mt-2 text-sm font-semibold text-zinc-200 break-keep">{t("dop.desc")}</p>
        <RadiusPicker radius={radius} locating={locating} locError={locError} count={pool.length} onChoose={chooseRadius} />
        <AvoidPanel tone="dark" />
        <button
          type="button"
          onClick={go}
          disabled={locating}
          className="dopamine-glow mt-6 w-full rounded-full bg-gradient-to-r from-red-500 to-orange-500 px-6 py-5 text-2xl font-black text-white ring-2 ring-white/70 transition hover:scale-[1.02] hover:brightness-110 disabled:opacity-60"
        >
          {t("dop.go")}
        </button>
        <ChancesLeft left={left} />
        <RecentPicks />
        {onExit && (
          <button
            type="button"
            onClick={onExit}
            className="mt-4 text-sm text-zinc-400 underline underline-offset-4 hover:text-zinc-200"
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
  const busy = spinning || skipping || (showRegion && !showFood);

  return (
    <div className="menu-pop mt-6">
      <h2 className="text-2xl font-black text-white">{t("dop.wheelTitle")}</h2>
      <p className="mt-1 text-sm text-zinc-300">
        {wheelRegions.length < REGIONS.length ? t("dop.wheelSubNear", { n: wheelRegions.length }) : t("dop.wheelSub")}
      </p>

      <RadiusPicker
        radius={radius}
        locating={locating}
        locError={locError}
        count={pool.length}
        onChoose={chooseRadius}
        disabled={spinning}
      />
      <ChancesLeft left={left} />
      <AvoidPanel tone="dark" />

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
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-300">{t("dop.region")}</p>
            <p className="dopamine-shout mt-2 text-4xl font-black text-white break-keep">📍 {pick.region.name[lang]}</p>
            {showFood ? (
              <div className="menu-pop mt-5 rounded-2xl bg-white/5 px-4 py-5">
                <p className="text-5xl">{pick.food.emoji}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.3em] text-zinc-300">{t("dop.mustEat")}</p>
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
                  className="mt-3 inline-block text-sm text-zinc-300 underline underline-offset-4 hover:text-white"
                >
                  {t("dop.find", { region: pick.region.short[lang], food: pick.food.name[lang] })}
                </a>
                <Link
                  href={`/regions/${pick.region.slug}#food-${pick.region.foods.findIndex((f) => f.name.ko === pick.food.name.ko) + 1}`}
                  className="mt-1 block text-sm text-zinc-300 underline underline-offset-4 hover:text-white"
                >
                  {t("dop.aboutFood")}
                </Link>
                <NearbyPlaces key={`${pick.region.id}-${pick.food.name.ko}-${pick.missionId}`} query={`${pick.region.id} ${pick.food.name.ko}`} />
                {!pick.daily && <AvoidThis name={pick.food.name.ko} className="mt-2 text-zinc-300" />}
                <DexButton regionId={pick.region.id} foodKo={pick.food.name.ko} />
                <Link
                  href={`/trip?region=${encodeURIComponent(pick.region.id)}`}
                  className="mt-3 inline-block rounded-full bg-bulb px-4 py-2 text-sm font-bold text-night transition hover:brightness-110"
                >
                  {t("dop.toTrip", { region: pick.region.short[lang] })}
                </Link>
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
              <p className="mt-5 animate-pulse text-lg font-bold text-red-200">{t("dop.picking")}</p>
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
          {left > 0 && (
            <button
              type="button"
              onClick={() => spin()}
              disabled={spinning || skipping}
              className="mt-3 w-full rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 disabled:opacity-50"
            >
              {t("dop.skipSpinLeft", { n: left })}
            </button>
          )}
        </>
      ) : (
        <button
          type="button"
          onClick={() => spin()}
          disabled={busy || left <= 0}
          className="dopamine-glow mt-6 w-full rounded-full bg-red-600 px-6 py-4 text-lg font-black text-white transition hover:bg-red-500 disabled:bg-zinc-700 disabled:text-zinc-200 disabled:shadow-none"
        >
          {spinning || (showRegion && !showFood)
            ? `${t("spin.spinning")} 🔥`
            : left <= 0
              ? t("dop.noLeft")
              : pending
                ? t("dop.skipSpinLeft", { n: left })
                : revealed
                  ? t("dop.more", { n: left })
                  : t("dop.spin")}
        </button>
      )}

      <button
        type="button"
        onClick={() => spin(true)}
        disabled={busy}
        className="mt-3 w-full rounded-full border border-bulb/60 px-6 py-3 text-sm font-bold text-bulb transition hover:bg-bulb/10 disabled:opacity-50"
      >
        {t("daily.button")}
      </button>
      <p className="mt-1.5 text-xs text-zinc-400 break-keep">{t("daily.hint")}</p>

      {guest && revealed && (
        <>
          <button
            type="button"
            onClick={guest.onLogin}
            className="mt-3 w-full rounded-full border border-red-400/60 px-6 py-3 text-sm font-bold text-red-200 transition hover:bg-red-500/15"
          >
            {t("dop.guestProof")}
          </button>
          <p className="mt-2 text-xs text-zinc-400">{t("dop.guestNote")}</p>
        </>
      )}

      <RecentPicks />

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
        <Link href="/board" className="font-semibold text-red-200 underline underline-offset-4 hover:text-white">
          {t("dop.board")}
        </Link>
        {onExit && (
          <button
            type="button"
            onClick={onExit}
            disabled={spinning}
            className="text-zinc-400 underline underline-offset-4 hover:text-zinc-200 disabled:opacity-50"
          >
            {t("dop.homeBack")}
          </button>
        )}
      </div>
    </div>
  );
}

/** 오늘 남은 기회를 알전구로 보여준다. */
function ChancesLeft({ left }: { left: number }) {
  const { t } = useLang();
  return (
    <p className="mt-3 flex items-center justify-center gap-2 text-sm font-bold text-zinc-100">
      <span aria-hidden="true" className="flex gap-1">
        {Array.from({ length: DOPAMINE_DAILY }, (_, i) => (
          <span
            key={i}
            className={`h-3 w-3 rounded-full ${i < left ? "bg-bulb shadow-[0_0_8px_#ffc857]" : "bg-zinc-700"}`}
          />
        ))}
      </span>
      <span className="break-keep">
        {left > 0 ? t("dop.left", { n: left, total: DOPAMINE_DAILY }) : t("dop.noLeftHint")}
      </span>
    </p>
  );
}

/** 어디까지 떠날지 고르는 칩. 반경을 처음 고를 때 위치를 묻는다. */
function RadiusPicker({
  radius,
  locating,
  locError,
  count,
  onChoose,
  disabled = false,
}: {
  radius: Radius;
  locating: boolean;
  locError: boolean;
  count: number;
  onChoose: (r: Radius) => void;
  disabled?: boolean;
}) {
  const { t } = useLang();
  return (
    <div className="mt-5 rounded-2xl border border-white/15 bg-white/5 px-3 py-3">
      <p className="text-sm font-bold text-zinc-100">{t("near.title")}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label={t("near.title")}>
        {RADIUS_OPTIONS.map((r) => {
          const active = radius === r;
          return (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled || locating}
              onClick={() => onChoose(r)}
              className={`rounded-full px-3 py-1.5 text-sm font-bold transition disabled:opacity-60 ${
                active ? "bg-bulb text-night" : "bg-white/10 text-zinc-100 hover:bg-white/20"
              }`}
            >
              {r === 0 ? t("near.all") : t("near.km", { km: r })}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-zinc-300 break-keep" aria-live="polite">
        {locating
          ? t("near.locating")
          : locError
            ? t("near.denied")
            : radius !== 0
              ? t("near.count", { n: count })
              : t("near.hint")}
      </p>
    </div>
  );
}
