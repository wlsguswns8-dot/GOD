"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { L10n } from "../i18n";
import { REGIONS } from "../regions";
import { mapSearchUrl, priceText } from "../format";
import {
  AGES,
  BUDGETS,
  DEFAULT_MIN,
  FOOD_PREFS,
  MIN_OPTIONS,
  NIGHTS,
  MOVES,
  PARTIES,
  activityPool,
  addDays,
  buildPlan,
  clock,
  dateLabel,
  decodePlan,
  describeSlot,
  encodePlan,
  findRegion,
  foodPool,
  newSlotId,
  nightsLabel,
  pinnedUrl,
  planTitle,
  rollPick,
  partyFromCount,
  MAX_KID_AGE,
  MAX_PEOPLE,
  settingsOf,
  sightPick,
  slotTimes,
  stayPool,
  type Plan,
  type PlanSettings,
  type Slot,
  type SlotKind,
} from "../trip";
import { KIND_LABEL, peopleText, tx, type TripTextKey } from "../trip-text";
import { deleteTrip, saveTrip } from "../_actions/trips";
import { createTripPost } from "../_actions/trip-board";
import type { SavedTrip } from "../_lib/trips";
import { useLang } from "../_components/LangProvider";
import { AvoidPanel, useAvoid } from "../_components/AvoidFoods";
import { PlanMap } from "./PlanMap";
import { SaveImage } from "./SaveImage";
import { CostSummary } from "./CostSummary";

type Stage = "setup" | "spin" | "plan";
type ReelKind = "region" | "sight" | "stay" | "food";
/** 슬롯 한 줄. pick 은 멈출 칸, shown 은 지금 보이는 칸 */
type Reel = { kind: ReelKind; pool: WheelItem[]; pick: WheelItem | null; shown: WheelItem | null; done: boolean };
type Seed = { sight?: string; stay?: string; meal?: string };
/** 첫 줄이 멈추는 때와 다음 줄까지 간격(ms) */
const REEL_FIRST_STOP_MS = 1100;
const REEL_GAP_MS = 750;
/** 룰렛 한 칸. key 는 고른 뒤 일정에 넣을 값이다. */
type WheelItem = { key: string; label: L10n; emoji: string };

/** 음식 룰렛 칸 수. 메뉴가 많으면 이만큼만 뽑아 올린다. */
const FOOD_WHEEL_MAX = 10;
/** 아이를 처음 넣을 때의 나이 */
const DEFAULT_KID_AGE = 5;
/** 로그인하러 가기 전에 짠 일정을 잠깐 남겨 두는 곳 */
const DRAFT_KEY = "trip-draft";

function pickOne<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function TripPlanner({
  today,
  loggedIn,
  initialTrips,
  initialCode,
  initialRegion,
  compact = false,
}: {
  /** 한국 시간 오늘 (YYYY-MM-DD). 서버와 브라우저가 같은 기본 출발일을 쓰게 서버에서 받는다. */
  today: string;
  loggedIn: boolean;
  initialTrips: SavedTrip[];
  /** 공유 링크로 들어왔을 때 시작할 일정 */
  initialCode?: string;
  /** 도파민 결과에서 "이 지역으로 여행 짜기"로 들어왔을 때의 지역. 지역 룰렛을 건너뛴다. */
  initialRegion?: string;
  /** 첫 화면에 넣는 작은 판. 룰렛까지만 돌리고 일정표는 /trip 화면에서 연다. */
  compact?: boolean;
}) {
  const { lang } = useLang();
  const router = useRouter();
  const t = (key: TripTextKey, vars?: Record<string, string | number>) => tx(lang, key, vars);

  const startPlan = useMemo(() => (initialCode ? decodePlan(initialCode) : null), [initialCode]);
  const [settings, setSettings] = useState<PlanSettings>(() =>
    startPlan
      ? settingsOf(startPlan)
      : { start: addDays(today, 7), nights: 1, party: "two", budget: "mid", style: "lodging", food: "local", age: "20", kids: false, adults: 2, kidAges: [], from: null, move: "car", fate: false },
  );
  const [stage, setStage] = useState<Stage>(startPlan ? "plan" : "setup");
  const [plan, setPlan] = useState<Plan | null>(startPlan);
  const [region, setRegion] = useState<string | null>(startPlan?.region ?? null);
  const [presetRegion, setPresetRegion] = useState<string | null>(
    () => (!initialCode && initialRegion && findRegion(initialRegion) ? initialRegion : null),
  );
  const avoid = useAvoid();

  // 슬롯 룰렛: 지역 · 숙소(당일치기면 할 일) · 음식 세 줄을 한 번에 돌려 위에서부터 차례로 멈춘다.
  const [reels, setReels] = useState<Reel[]>([]);
  const [spinning, setSpinning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (ticker.current) clearInterval(ticker.current);
    ticker.current = null;
  };
  useEffect(() => stopTimers, []);

  // 저장·공유
  const [trips, setTrips] = useState(initialTrips);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");

  // 로그인하러 가기 전에 짠 일정이 있으면 돌아와서 이어서 쓴다. 공유 링크로 들어왔으면 그 일정이 먼저다.
  useEffect(() => {
    if (compact || initialCode) return;
    let draft: Plan | null = null;
    try {
      const code = localStorage.getItem(DRAFT_KEY);
      localStorage.removeItem(DRAFT_KEY);
      draft = code ? decodePlan(code) : null;
    } catch {
      // 저장소를 못 쓰는 브라우저면 이어 쓰기를 건너뛴다.
    }
    if (!draft) return;
    setPlan(draft);
    setRegion(draft.region);
    setSettings(settingsOf(draft));
    setStage("plan");
    setNote(tx(lang, "draftRestored"));
    // 처음 한 번만 확인한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 지금 일정을 브라우저에 남겨 두고 로그인 화면(첫 화면)으로 간다. */
  function goLogin() {
    if (plan) {
      try {
        localStorage.setItem(DRAFT_KEY, encodePlan(plan));
      } catch {
        // 남기지 못해도 로그인은 할 수 있다.
      }
    }
    router.push("/");
  }

  async function submitPost(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!plan || busy) return;
    setBusy(true);
    setNote(null);
    try {
      const res = await createTripPost(encodePlan(plan), postTitle, postBody);
      if (res.ok) router.push(`/trip/board/${res.id}`);
      else setNote(res.message);
    } catch {
      setNote(t("err"));
    } finally {
      setBusy(false);
    }
  }

  const set = <K extends keyof PlanSettings>(key: K, value: PlanSettings[K]) => setSettings((s) => ({ ...s, [key]: value }));

  /** 아이와 함께면 어른·아이 수로 인원 구간을 맞춘다. 숙소 후보를 고를 때 쓴다. */
  const withParty = (s: PlanSettings): PlanSettings =>
    s.kids ? { ...s, party: partyFromCount(s.adults + s.kidAges.length) } : s;

  function toggleKids() {
    setSettings((s) => {
      const kids = !s.kids;
      return withParty({ ...s, kids, kidAges: kids && s.kidAges.length === 0 ? [DEFAULT_KID_AGE] : s.kidAges });
    });
  }

  const setAdults = (adults: number) => setSettings((s) => withParty({ ...s, adults }));

  function setKidCount(count: number) {
    setSettings((s) => {
      const kidAges =
        count > s.kidAges.length
          ? [...s.kidAges, ...Array<number>(count - s.kidAges.length).fill(DEFAULT_KID_AGE)]
          : s.kidAges.slice(0, count);
      return withParty({ ...s, kidAges });
    });
  }

  const setKidAge = (index: number, age: number) =>
    setSettings((s) => ({ ...s, kidAges: s.kidAges.map((a, i) => (i === index ? age : a)) }));

  /** 슬롯 한 줄에 들어갈 후보 */
  function poolFor(kind: ReelKind, regionId: string | null): WheelItem[] {
    if (kind === "region") return REGIONS.map((x) => ({ key: x.id, label: x.short, emoji: "📍" }));
    if (kind === "sight") {
      return activityPool(settings).map((a) => ({
        key: sightPick(a, Math.floor(Math.random() * a.keywords.length)),
        label: a.label,
        emoji: a.emoji,
      }));
    }
    if (kind === "stay") return stayPool(settings).map((s) => ({ key: s.id, label: s.label, emoji: s.emoji }));
    const r = regionId ? findRegion(regionId) : null;
    return r
      ? shuffle(foodPool(r, settings.food, settings.budget, avoid))
          .slice(0, FOOD_WHEEL_MAX)
          .map((f) => ({ key: f.name, label: f.label, emoji: f.emoji }))
      : [];
  }

  /**
   * 슬롯을 돌린다. only 를 주면 그 줄만 다시 돌린다(지역을 바꾸면 음식도 같이 바뀐다).
   * lock 은 직접 고른 지역. 있으면 지역 줄은 돌지 않는다.
   */
  function roll(only?: number, lock: string | null = presetRegion) {
    if (spinning) return;
    stopTimers();
    const kinds: ReelKind[] = ["region", settings.nights > 0 ? "stay" : "sight", "food"];
    const prev = reels.length === kinds.length && reels.every((r, i) => r.kind === kinds[i]) ? reels : [];
    const spinIdx =
      only === undefined || prev.length === 0 ? kinds.map((_, i) => i) : only === 0 ? [0, kinds.indexOf("food")] : [only];
    const regionId = lock ?? (spinIdx.includes(0) ? pickOne(REGIONS).id : (prev[0]?.pick?.key ?? pickOne(REGIONS).id));

    const next: Reel[] = kinds.map((kind, i) => {
      const locked = kind === "region" && !!lock;
      if (!spinIdx.includes(i) && prev[i] && !locked) return { ...prev[i], done: true };
      const pool = poolFor(kind, regionId);
      const pick = kind === "region" ? (pool.find((p) => p.key === regionId) ?? null) : pool.length ? pickOne(pool) : null;
      return { kind, pool, pick, shown: locked ? pick : pool.length ? pickOne(pool) : null, done: locked || pool.length === 0 };
    });
    setReels(next);
    setRegion(regionId);

    const rolling = next.flatMap((r, i) => (r.done ? [] : [i]));
    if (rolling.length === 0) return;
    setSpinning(true);
    ticker.current = setInterval(() => {
      setReels((rs) => rs.map((r) => (r.done || r.pool.length === 0 ? r : { ...r, shown: pickOne(r.pool) })));
    }, 70);
    rolling.forEach((idx, k) => {
      timers.current.push(
        setTimeout(() => {
          setReels((rs) => rs.map((r, i) => (i === idx ? { ...r, shown: r.pick, done: true } : r)));
          if (k === rolling.length - 1) {
            stopTimers();
            setSpinning(false);
          }
        }, REEL_FIRST_STOP_MS + k * REEL_GAP_MS),
      );
    });
  }

  /** 설정을 마치고 바로 슬롯을 돌린다. 정해 둔 지역이 있으면 지역 줄은 고정한다. */
  function begin() {
    setReels([]);
    setStage("spin");
    roll();
  }

  /** 지역을 직접 고르거나(id) 다시 룰렛에 맡긴다(null). */
  function chooseRegion(id: string | null) {
    if (spinning) return;
    setPresetRegion(id);
    roll(0, id);
  }

  function makePlan(regionId: string, nextSeed: Seed) {
    const built = buildPlan(settings, regionId, nextSeed, avoid);
    if (compact) {
      router.push(`/trip?p=${encodePlan(built)}`);
      return;
    }
    setPlan(built);
    setSavedId(null);
    setNote(null);
    setStage("plan");
  }

  /** 슬롯 결과로 일정을 만든다. 할 일·숙소·음식 중 나온 것은 일정에 꼭 넣고, 나머지는 알아서 채운다. */
  function confirmReels() {
    if (spinning) return;
    const regionId = reels.find((r) => r.kind === "region")?.pick?.key;
    if (!regionId) return;
    const seed: Seed = {};
    for (const r of reels) {
      if (!r.pick) continue;
      if (r.kind === "sight") seed.sight = r.pick.key;
      else if (r.kind === "stay") seed.stay = r.pick.key;
      else if (r.kind === "food") seed.meal = r.pick.key;
    }
    makePlan(regionId, seed);
  }

  /* ───── 일정 고치기 ───── */

  function update(fn: (p: Plan) => Plan) {
    setPlan((p) => (p ? fn(p) : p));
    setNote(null);
  }

  const reroll = (slot: Slot) =>
    update((p) => ({ ...p, slots: p.slots.map((s) => (s.id === slot.id ? { ...s, pick: rollPick(p, s.kind, s.pick, avoid), place: undefined } : s)) }));

  const remove = (slot: Slot) => update((p) => ({ ...p, slots: p.slots.filter((s) => s.id !== slot.id) }));

  const setMin = (slot: Slot, min: number) =>
    update((p) => ({ ...p, slots: p.slots.map((s) => (s.id === slot.id ? { ...s, min } : s)) }));

  /** 같은 날 안에서 앞뒤 칸과 자리를 바꾼다. 숙소는 늘 하루 끝이라 움직이지 않는다. */
  function move(slot: Slot, dir: -1 | 1) {
    update((p) => {
      const sameDay = p.slots.filter((s) => s.day === slot.day && s.kind !== "stay");
      const i = sameDay.findIndex((s) => s.id === slot.id);
      const other = sameDay[i + dir];
      if (!other) return p;
      const a = p.slots.findIndex((s) => s.id === slot.id);
      const b = p.slots.findIndex((s) => s.id === other.id);
      const slots = [...p.slots];
      [slots[a], slots[b]] = [slots[b], slots[a]];
      return { ...p, slots };
    });
  }

  function add(day: number, kind: SlotKind) {
    update((p) => ({ ...p, slots: [...p.slots, { id: newSlotId(), day, kind, pick: rollPick(p, kind, undefined, avoid), min: DEFAULT_MIN[kind] }] }));
  }

  async function copyLink() {
    if (!plan) return;
    const url = `${window.location.origin}/trip/view?p=${encodePlan(plan)}`;
    try {
      await navigator.clipboard.writeText(url);
      setNote(`${t("copied")} ${t("voteShare")}`);
    } catch {
      window.prompt(t("share"), url);
    }
  }

  async function save() {
    if (!plan || busy) return;
    setBusy(true);
    try {
      const res = await saveTrip(encodePlan(plan), savedId);
      if (res.ok) {
        setSavedId(res.id);
        setTrips(res.trips);
        setNote(t("saved"));
      } else {
        setNote(res.message);
      }
    } catch {
      setNote(t("err"));
    } finally {
      setBusy(false);
    }
  }

  function openTrip(trip: SavedTrip) {
    const p = decodePlan(trip.code);
    if (!p) return;
    setPlan(p);
    setRegion(p.region);
    setSettings(settingsOf(p));
    setSavedId(trip.id);
    setNote(null);
    setStage("plan");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeTrip(trip: SavedTrip) {
    if (!window.confirm(t("delConfirm"))) return;
    const list = await deleteTrip(trip.id);
    if (list) {
      setTrips(list);
      if (savedId === trip.id) setSavedId(null);
    }
  }

  /* ───── 화면 ───── */

  const chip = (active: boolean) =>
    `rounded-full px-3.5 py-2 text-sm transition ${active ? "bg-bulb font-bold text-night" : "bg-white/10 text-chalk/80 hover:bg-white/15"}`;
  const primary =
    "stool-button rounded-2xl bg-stool px-6 pt-3 pb-4 font-display text-xl text-white transition hover:brightness-110 disabled:opacity-50";
  const quiet = "text-sm text-chalk/60 underline underline-offset-4 hover:text-chalk disabled:opacity-50";
  const label = "mb-2 block text-sm font-semibold text-chalk/70";

  const savedList = !compact && loggedIn && trips.length > 0 && (
    <section className="mt-8 border-t border-chalk/15 pt-5">
      <h3 className="font-display text-xl">{t("myTrips")}</h3>
      <ul className="mt-3 grid gap-2">
        {trips.map((trip) => {
          const p = decodePlan(trip.code);
          if (!p) return null;
          return (
            <li key={trip.id} className="flex items-center justify-between gap-2 rounded-xl bg-black/20 px-4 py-2.5 text-sm">
              <span className={`truncate ${trip.id === savedId ? "font-bold text-bulb" : ""}`}>{planTitle(p, lang)}</span>
              <span className="flex shrink-0 gap-3">
                <button type="button" onClick={() => openTrip(trip)} className={quiet}>
                  {t("open")}
                </button>
                <button type="button" onClick={() => removeTrip(trip)} className={`${quiet} text-red-300/80`}>
                  {t("del")}
                </button>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );

  if (stage === "setup") {
    return (
      <div className="mt-6 grid gap-5 text-left">
        {presetRegion && (
          <div className="rounded-2xl bg-bulb/15 px-4 py-3 text-sm break-keep">
            <p className="font-semibold text-bulb">{t("presetRegion", { region: findRegion(presetRegion)?.short[lang] ?? presetRegion })}</p>
            <button type="button" onClick={() => setPresetRegion(null)} className="mt-1 text-chalk/70 underline underline-offset-4 hover:text-chalk">
              {t("presetClear")}
            </button>
          </div>
        )}
        <div>
          <span className={label}>{t("nights")}</span>
          <div className="flex flex-wrap gap-2">
            {NIGHTS.map((n) => (
              <button key={n} type="button" onClick={() => set("nights", n)} className={chip(settings.nights === n)}>
                {nightsLabel(n, lang)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <label className="block">
            <span className={label}>{t("start")}</span>
            <input
              type="date"
              value={settings.start}
              min={today}
              onChange={(e) => e.target.value && set("start", e.target.value)}
              className="h-11 rounded-xl bg-chalk px-3 text-night outline-none focus:ring-2 focus:ring-bulb"
            />
          </label>
          <p className="pb-2.5 text-sm text-chalk/80">
            {t("back")}: <b>{dateLabel(addDays(settings.start, settings.nights), lang)}</b>
          </p>
        </div>
        <div>
          <span className={label}>{t("age")}</span>
          <div className="flex flex-wrap gap-2">
            {AGES.map((a) => (
              <button key={a.id} type="button" onClick={() => set("age", a.id)} className={chip(settings.age === a.id)}>
                {a.label[lang]}
              </button>
            ))}
            <button type="button" onClick={toggleKids} aria-pressed={settings.kids} className={chip(settings.kids)}>
              👶 {t("kids")}
            </button>
          </div>
          {settings.kids ? (
            <p className="mt-2 text-xs text-chalk/60 break-keep">{t("kidsOn")}</p>
          ) : (
            (settings.age === "30" || settings.age === "40") && (
              <p className="mt-2 text-xs text-chalk/60 break-keep">{t("kidsHint")}</p>
            )
          )}
        </div>
        <div>
          <span className={label}>{t("party")}</span>
          {settings.kids ? (
            <div className="grid gap-3 rounded-2xl bg-black/20 p-3">
              <Stepper label={t("adults")} value={settings.adults} min={1} max={MAX_PEOPLE - settings.kidAges.length} onChange={setAdults} />
              <Stepper
                label={t("children")}
                value={settings.kidAges.length}
                min={1}
                max={Math.min(10, MAX_PEOPLE - settings.adults)}
                onChange={setKidCount}
              />
              <div className="flex flex-wrap gap-2">
                {settings.kidAges.map((age, i) => (
                  <label key={i} className="flex items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-sm">
                    {t("kidN", { n: i + 1 })}
                    <select
                      value={age}
                      onChange={(e) => setKidAge(i, Number(e.target.value))}
                      className="h-8 rounded-lg bg-chalk px-1.5 text-night"
                    >
                      {Array.from({ length: MAX_KID_AGE + 1 }, (_, a) => (
                        <option key={a} value={a}>
                          {t("ageN", { n: a })}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <p className="text-xs text-chalk/55 break-keep">{t("kidAgeNote")}</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {PARTIES.map((p) => (
                <button key={p.id} type="button" onClick={() => set("party", p.id)} className={chip(settings.party === p.id)}>
                  {p.label[lang]}
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <span className={label}>{t("budget")}</span>
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <button key={b.id} type="button" onClick={() => set("budget", b.id)} className={chip(settings.budget === b.id)}>
                {b.label[lang]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <label className="block">
            <span className={label}>{t("from")}</span>
            <select
              value={settings.from ?? ""}
              onChange={(e) => set("from", e.target.value || null)}
              className="h-11 rounded-xl bg-chalk px-3 text-night outline-none focus:ring-2 focus:ring-bulb"
            >
              <option value="">{t("fromNone")}</option>
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.short[lang]}
                </option>
              ))}
            </select>
          </label>
          {settings.from && (
            <div>
              <span className={label}>{t("move")}</span>
              <div className="flex flex-wrap gap-2">
                {MOVES.map((m) => (
                  <button key={m} type="button" onClick={() => set("move", m)} className={chip(settings.move === m)}>
                    {t(m === "car" ? "moveCar" : "moveTransit")}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div>
          <span className={label}>{t("food")}</span>
          <div className="flex flex-wrap gap-2">
            {FOOD_PREFS.map((f) => (
              <button key={f.id} type="button" onClick={() => set("food", f.id)} className={chip(settings.food === f.id)}>
                {f.label[lang]}
              </button>
            ))}
          </div>
        </div>
        <AvoidPanel />
        <button
          type="button"
          onClick={() => set("fate", !settings.fate)}
          aria-pressed={settings.fate}
          className={`rounded-2xl border-2 px-4 py-3 text-left transition ${
            settings.fate ? "border-orange-500 bg-orange-500/15 shadow-[0_0_24px_rgba(249,115,22,0.35)]" : "border-white/15 hover:border-white/30"
          }`}
        >
          <span className="font-display text-lg">
            {settings.fate ? "🔥" : "⬜"} {t("fate")}
          </span>
          <span className="mt-0.5 block text-xs leading-5 break-keep text-chalk/65">{t("fateDesc")}</span>
        </button>
        <button type="button" onClick={begin} className={`${primary} mt-2 justify-self-center`}>
          {t("go")} →
        </button>
        {savedList}
      </div>
    );
  }

  if (stage === "spin") {
    const reelLabel: Record<ReelKind, TripTextKey> = { region: "reelRegion", sight: "reelSight", stay: "reelStay", food: "reelFood" };
    const ready = !spinning && reels.length > 0 && reels.every((r) => r.done);
    return (
      <div className="mt-6 text-center">
        <h3 className="font-display text-3xl" aria-live="polite">
          {settings.fate ? (ready ? t("fateDone") : t("fateSpinning")) : ready ? t("slotDone") : t("slotSpinning")}
        </h3>
        <div className="mx-auto mt-5 grid max-w-sm gap-3">
          {reels.map((r, i) => {
            const locked = r.kind === "region" && !!presetRegion;
            return (
              <div
                key={r.kind}
                className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition ${
                  r.done ? "border-bulb bg-bulb/10" : "border-white/15 bg-black/30"
                }`}
              >
                <span className="w-14 shrink-0 text-sm text-chalk/70">{t(reelLabel[r.kind])}</span>
                <span className={`min-w-0 flex-1 truncate font-display text-2xl ${r.done ? "text-bulb" : "text-chalk/70"}`}>
                  {r.shown ? `${r.shown.emoji} ${r.shown.label[lang]}` : t("reelNone")}
                </span>
                {locked && !settings.fate ? (
                  <span className="shrink-0 text-lg" title={t("pickRegion")}>
                    📌
                  </span>
                ) : (
                  ready &&
                  !settings.fate &&
                  r.pool.length > 1 && (
                    <IconButton label={t("respin")} onClick={() => roll(i)}>
                      🎲
                    </IconButton>
                  )
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-2 min-h-5 text-xs text-chalk/55">{ready ? t(settings.fate ? "fateHint" : "reelHint") : ""}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {!settings.fate && (
          <button type="button" onClick={() => roll()} disabled={spinning} className="rounded-2xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/15 disabled:opacity-40">
            {t("respinAll")}
          </button>
          )}
          <button type="button" onClick={confirmReels} disabled={!ready} className={`${primary} disabled:opacity-40`}>
            {t("makeIt")} →
          </button>
        </div>
        {!settings.fate && (
        <label className="mt-5 inline-flex items-center gap-2 text-sm text-chalk/70">
          {t("pickRegion")}
          <select
            value={presetRegion ?? ""}
            onChange={(e) => chooseRegion(e.target.value || null)}
            disabled={spinning}
            className="h-9 rounded-lg bg-chalk px-2 text-night"
          >
            <option value="">{t("regionRandom")}</option>
            {REGIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name[lang]}
              </option>
            ))}
          </select>
        </label>
        )}
        {!settings.fate && (
        <div className="mt-5">
          <button type="button" onClick={() => setStage("setup")} disabled={spinning} className={quiet}>
            ← {t("restart")}
          </button>
        </div>
        )}
      </div>
    );
  }

  if (!plan) return null;
  const times = slotTimes(plan.slots);
  const regionInfo = findRegion(plan.region);

  return (
    <div className="mt-6 text-left">
      <h3 className="font-display text-2xl">
        📍 {regionInfo?.name[lang]} · {nightsLabel(plan.nights, lang)}
      </h3>
      <p className="mt-1 text-sm text-chalk/70">
        {dateLabel(plan.start, lang)} → {dateLabel(addDays(plan.start, plan.nights), lang)} ·{" "}
        {peopleText(plan, lang)}
      </p>
      {plan.fate && (
        <p className="mt-2 inline-block rounded-full bg-orange-500/20 px-3 py-1 text-xs font-bold text-orange-300">{tx(lang, "fateBadge")}</p>
      )}
      <CostSummary plan={plan} lang={lang} />
      <p className="mt-2 text-xs text-chalk/55">{t("mapHint")}</p>

      {Array.from({ length: plan.nights + 1 }, (_, day) => {
        const daySlots = plan.slots.filter((s) => s.day === day);
        const ordered = [...daySlots.filter((s) => s.kind !== "stay"), ...daySlots.filter((s) => s.kind === "stay")];
        const movable = ordered.filter((s) => s.kind !== "stay");
        return (
          <section key={day} className="mt-5 rounded-2xl bg-black/20 p-3 sm:p-4">
            <h4 className="font-display text-xl">
              {t("day", { n: day + 1 })} <span className="text-base text-chalk/60">{dateLabel(addDays(plan.start, day), lang)}</span>
            </h4>
            {ordered.length === 0 && <p className="mt-2 text-sm text-chalk/60">{t("emptyDay")}</p>}
            <ol className="mt-2 grid gap-2">
              {ordered.map((slot) => {
                const info = describeSlot(plan, slot, lang);
                if (!info) return null;
                const i = movable.findIndex((s) => s.id === slot.id);
                return (
                  <li key={slot.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-black/20 px-3 py-2.5">
                    <span className="w-12 shrink-0 font-mono text-sm text-bulb">{clock(times.get(slot.id) ?? 0)}</span>
                    <span className="min-w-40 flex-1">
                      <span className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-chalk/70">{KIND_LABEL[slot.kind][lang]}</span>
                      <a
                        href={mapSearchUrl(info.mapQuery, lang)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold break-keep underline-offset-4 hover:underline"
                      >
                        {info.emoji} {info.title}
                      </a>
                      {info.cost > 0 && <span className="ml-1.5 text-xs text-chalk/55">{priceText(info.cost, lang)}</span>}
                      {slot.place && (
                        <a href={pinnedUrl(slot.place)} target="_blank" rel="noopener noreferrer" className="mt-0.5 block text-xs text-bulb underline-offset-2 hover:underline">
                          📌 {slot.place.name}
                        </a>
                      )}
                    </span>
                    <span className="ml-auto flex shrink-0 items-center gap-1">
                      {slot.kind !== "stay" && (
                        <select
                          value={slot.min}
                          onChange={(e) => setMin(slot, Number(e.target.value))}
                          aria-label={t("minutes")}
                          title={t("minutes")}
                          className="h-8 rounded-lg bg-white/10 px-1 text-xs text-chalk"
                        >
                          {(MIN_OPTIONS as readonly number[]).includes(slot.min) ? null : <option value={slot.min}>{slot.min}′</option>}
                          {MIN_OPTIONS.map((m) => (
                            <option key={m} value={m} className="text-night">
                              {m >= 60 ? `${m / 60}h` : `${m}′`}
                            </option>
                          ))}
                        </select>
                      )}
                      {!plan.fate && (
                      <IconButton label={t("reroll")} onClick={() => reroll(slot)}>
                        🎲
                      </IconButton>
                      )}
                      {slot.kind !== "stay" && (
                        <>
                          <IconButton label={t("up")} onClick={() => move(slot, -1)} disabled={i <= 0}>
                            ↑
                          </IconButton>
                          <IconButton label={t("down")} onClick={() => move(slot, 1)} disabled={i < 0 || i >= movable.length - 1}>
                            ↓
                          </IconButton>
                        </>
                      )}
                      <IconButton label={t("remove")} onClick={() => remove(slot)}>
                        ✕
                      </IconButton>
                    </span>
                  </li>
                );
              })}
            </ol>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["sight", "meal", "cafe"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => add(day, kind)}
                  className="rounded-full border border-dashed border-chalk/30 px-3 py-1 text-xs text-chalk/75 hover:border-bulb hover:text-bulb"
                >
                  {t("add", { x: KIND_LABEL[kind][lang] })}
                </button>
              ))}
              {day < plan.nights && !daySlots.some((s) => s.kind === "stay") && (
                <button
                  type="button"
                  onClick={() => add(day, "stay")}
                  className="rounded-full border border-dashed border-chalk/30 px-3 py-1 text-xs text-chalk/75 hover:border-bulb hover:text-bulb"
                >
                  {t("add", { x: KIND_LABEL.stay[lang] })}
                </button>
              )}
            </div>
          </section>
        );
      })}

      <PlanMap
        code={encodePlan(plan)}
        onPin={(index, place) =>
          update((p) => ({ ...p, slots: p.slots.map((s, i) => (i === index ? { ...s, place: place ?? undefined } : s)) }))
        }
      />
      <SaveImage plan={plan} code={encodePlan(plan)} lang={lang} />

      <section className="mt-6 rounded-2xl bg-black/25 p-4">
        <h4 className="font-display text-xl">{t("post")}</h4>
        {loggedIn ? (
          <form onSubmit={submitPost} className="mt-3 grid gap-2">
            <input
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              maxLength={60}
              placeholder={planTitle(plan, lang)}
              aria-label={t("postTitle")}
              className="h-11 rounded-xl bg-chalk px-3 text-sm text-night outline-none placeholder:text-night/45 focus:ring-2 focus:ring-bulb"
            />
            <textarea
              value={postBody}
              onChange={(e) => setPostBody(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder={t("postPlaceholder")}
              aria-label={t("postBody")}
              className="resize-y rounded-xl bg-chalk px-3 py-2.5 text-sm text-night outline-none placeholder:text-night/45 focus:ring-2 focus:ring-bulb"
            />
            <button type="submit" disabled={busy} className={`${primary} justify-self-end`}>
              {t("postSubmit")}
            </button>
          </form>
        ) : (
          <div className="mt-2">
            <p className="text-sm text-chalk/70">{t("postLogin")}</p>
            <button
              type="button"
              onClick={goLogin}
              className="mt-2 rounded-2xl bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/15"
            >
              {t("postLoginGo")} →
            </button>
          </div>
        )}
      </section>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        {loggedIn && (
          <button type="button" onClick={save} disabled={busy} className="rounded-2xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/15">
            💾 {t("save")}
          </button>
        )}
        <button type="button" onClick={copyLink} className="rounded-2xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/15">
          🔗 {t("share")}
        </button>
        <Link href="/trip/board" className="rounded-2xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/15">
          🗺️ {t("boardLink")}
        </Link>
      </div>
      {note && (
        <p className="mt-3 text-center text-sm text-bulb" role="status">
          {note}
        </p>
      )}
      <p className="mt-5 text-center">
        <button type="button" onClick={() => setStage("setup")} className={quiet}>
          ← {t("restart")}
        </button>
      </p>
      {savedList}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-sm hover:bg-white/20 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/** − 숫자 + 로 사람 수를 고른다. */
function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const button =
    "flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg font-bold hover:bg-white/20 disabled:opacity-30";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold">{label}</span>
      <span className="flex items-center gap-3">
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`${label} −`} className={button}>
          −
        </button>
        <span className="w-6 text-center font-display text-xl" aria-live="polite">
          {value}
        </span>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`${label} +`} className={button}>
          +
        </button>
      </span>
    </div>
  );
}
