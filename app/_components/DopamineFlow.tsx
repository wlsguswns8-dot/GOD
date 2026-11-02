"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { REGIONS, type Region, type RegionFood } from "../regions";
import { DATE_LOCALE, type Lang } from "../i18n";
import { mapSearchUrl } from "../format";
import { addProof, parseProofs, useProofsRaw, type Proof } from "../wallet";
import { SPIN_MS, Wheel, nextRotation } from "./Wheel";
import { useLang } from "./LangProvider";

type Stage = "ready" | "spin" | "proof";
type Pick = { region: Region; food: RegionFood };

const FOOD_DELAY_MS = 900;

function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/** 사진을 긴 변 720px JPEG로 줄인다. localStorage에 넣을 수 있는 크기로 만들기 위해서다. */
async function shrinkPhoto(file: File, max = 720): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.75);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function formatTime(at: number, lang: Lang) {
  return new Date(at).toLocaleString(DATE_LOCALE[lang], {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** 인증샷에는 한국어 이름이 저장돼 있으니 지금 언어 이름으로 바꿔 보여준다. */
function proofLabels(p: Proof, lang: Lang) {
  const region = REGIONS.find((r) => r.id === p.region);
  const food = region?.foods.find((f) => f.name.ko === p.food);
  return { region: region?.short[lang] ?? p.region, food: food?.name[lang] ?? p.food };
}

export function DopamineFlow({ onExit }: { onExit: () => void }) {
  const { lang, t } = useLang();
  const [stage, setStage] = useState<Stage>("ready");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);
  const [showRegion, setShowRegion] = useState(false);
  const [showFood, setShowFood] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  const proofsRaw = useProofsRaw();
  const proofs = useMemo(() => parseProofs(proofsRaw), [proofsRaw]);
  const slices = useMemo(() => REGIONS.map((r) => ({ label: r.short[lang], starve: false })), [lang]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  function spin() {
    if (spinning) return;
    const index = Math.floor(Math.random() * REGIONS.length);
    const region = REGIONS[index];
    setPick({ region, food: pickRandom(region.foods) });
    setShowRegion(false);
    setShowFood(false);
    setRotation((r) => nextRotation(r, index, REGIONS.length));
    setSpinning(true);
    timers.current.push(
      setTimeout(() => {
        setSpinning(false);
        setShowRegion(true);
      }, SPIN_MS + 150),
      setTimeout(() => setShowFood(true), SPIN_MS + 150 + FOOD_DELAY_MS),
    );
  }

  function goToProof() {
    setPhoto(null);
    setSaved(false);
    setError(null);
    setStage("proof");
  }

  function again() {
    setPick(null);
    setShowRegion(false);
    setShowFood(false);
    setStage("ready");
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setSaved(false);
    setLoadingPhoto(true);
    try {
      setPhoto(await shrinkPhoto(file));
    } catch {
      setError(t("dop.badPhoto"));
    } finally {
      setLoadingPhoto(false);
    }
  }

  function submitProof() {
    if (!photo || !pick) return;
    // 언어를 바꿔도 다시 찾을 수 있도록 한국어 이름으로 저장한다.
    const ok = addProof({ at: Date.now(), region: pick.region.id, food: pick.food.name.ko, photo });
    if (ok) setSaved(true);
    else setError(t("dop.noSpace"));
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
        <button
          type="button"
          onClick={onExit}
          className="mt-4 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-300"
        >
          {t("dop.scared")}
        </button>
      </div>
    );
  }

  if (stage === "spin") {
    return (
      <div className="menu-pop mt-6">
        <h2 className="text-2xl font-black text-red-500">{t("dop.wheelTitle")}</h2>
        <p className="mt-1 text-sm text-zinc-400">{t("dop.wheelSub")}</p>

        <div className="mt-6 rounded-full bg-red-600/10 p-2">
          <Wheel slices={slices} rotation={rotation} pointerClassName="border-t-red-500" />
        </div>

        <div aria-live="polite">
          {showRegion && pick && (
            <div className="menu-pop mt-6 rounded-3xl border border-red-600/40 bg-red-950/60 px-4 py-6">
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
                </div>
              ) : (
                <p className="mt-5 animate-pulse text-lg font-bold text-red-300">{t("dop.picking")}</p>
              )}
            </div>
          )}
        </div>

        {showFood && pick ? (
          <>
            <button
              type="button"
              onClick={goToProof}
              className="dopamine-glow mt-6 w-full rounded-full bg-red-600 px-6 py-4 text-lg font-black text-white transition hover:bg-red-500"
            >
              {t("dop.toProof")}
            </button>
            <button
              type="button"
              onClick={spin}
              className="mt-3 w-full rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-white/10"
            >
              {t("spin.again")}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={spin}
            disabled={spinning || showRegion}
            className="dopamine-glow mt-6 w-full rounded-full bg-red-600 px-6 py-4 text-lg font-black text-white transition hover:bg-red-500 disabled:opacity-60"
          >
            {spinning || showRegion ? `${t("spin.spinning")} 🔥` : t("dop.spin")}
          </button>
        )}

        <button
          type="button"
          onClick={onExit}
          disabled={spinning}
          className="mt-4 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-300 disabled:opacity-50"
        >
          {t("dop.homeBack")}
        </button>
      </div>
    );
  }

  // stage === "proof"
  return (
    <div className="menu-pop mt-6">
      <h2 className="text-2xl font-black text-red-500">{t("dop.proofTitle")}</h2>
      {pick && (
        <p className="mt-2 text-sm text-zinc-300 break-keep">
          <span className="font-bold text-white">
            {pick.region.short[lang]} {pick.food.name[lang]}
          </span>
          {t("dop.proofAsk")}
        </p>
      )}

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onFile}
        className="hidden"
      />

      {photo ? (
        <div className="relative mt-5 overflow-hidden rounded-3xl border border-red-600/40">
          {/* eslint-disable-next-line @next/next/no-img-element -- 사용자가 올린 data URL이라 next/image 최적화 대상이 아니다 */}
          <img src={photo} alt={t("dop.photoAlt")} className="w-full object-cover" />
          {pick && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-left">
              <p className="text-lg font-black text-white">
                {pick.food.emoji} {pick.food.name[lang]}
              </p>
              <p className="text-xs text-zinc-300">📍 {pick.region.name[lang]}</p>
            </div>
          )}
          {saved && (
            <div className="absolute right-4 top-4 rotate-12 rounded-xl border-4 border-red-600 bg-black/40 px-3 py-1 text-xl font-black text-red-500">
              {t("dop.done")}
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={loadingPhoto}
          className="mt-5 flex w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-red-600/60 bg-red-950/30 px-4 py-14 text-red-300 transition hover:bg-red-950/60 disabled:opacity-60"
        >
          <span className="text-5xl">📷</span>
          <span className="mt-3 font-bold">{loadingPhoto ? t("dop.loadingPhoto") : t("dop.pickPhoto")}</span>
        </button>
      )}

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {photo && !saved && (
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={loadingPhoto}
            className="flex-1 rounded-full border border-white/20 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/10 disabled:opacity-50"
          >
            {t("dop.repick")}
          </button>
          <button
            type="button"
            onClick={submitProof}
            disabled={loadingPhoto}
            className="dopamine-glow flex-1 rounded-full bg-red-600 px-4 py-3 font-black text-white hover:bg-red-500 disabled:opacity-50"
          >
            {t("dop.submit")}
          </button>
        </div>
      )}

      {saved && (
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onExit}
            className="flex-1 rounded-full border border-white/20 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/10"
          >
            {t("dop.home")}
          </button>
          <button
            type="button"
            onClick={again}
            className="dopamine-glow flex-1 rounded-full bg-red-600 px-4 py-3 font-black text-white hover:bg-red-500"
          >
            {t("dop.more")}
          </button>
        </div>
      )}

      {!saved && (
        <button
          type="button"
          onClick={() => setStage("spin")}
          className="mt-4 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-300"
        >
          {t("dop.backToWheel")}
        </button>
      )}

      {proofs.length > 0 && (
        <div className="mt-8 text-left">
          <p className="text-sm font-bold text-zinc-300">{t("dop.records")}</p>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {proofs.map((p) => {
              const labels = proofLabels(p, lang);
              return (
                <li key={p.at} className="overflow-hidden rounded-xl bg-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element -- 저장된 data URL 사진 */}
                  <img
                    src={p.photo}
                    alt={t("dop.proofImgAlt", labels)}
                    className="aspect-square w-full object-cover"
                  />
                  <div className="p-1.5">
                    <p className="truncate text-xs font-bold text-zinc-200">{labels.food}</p>
                    <p className="truncate text-[10px] text-zinc-500">
                      {labels.region} · {formatTime(p.at, lang)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
