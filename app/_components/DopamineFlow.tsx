"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { REGIONS, type Region } from "../regions";
import { addProof, parseProofs, useProofsRaw } from "../wallet";
import { SPIN_MS, Wheel, nextRotation, type WheelSlice } from "./Wheel";

type Stage = "ready" | "spin" | "proof";
type Pick = { region: Region; food: Region["foods"][number] };

const SLICES: WheelSlice[] = REGIONS.map((r) => ({ label: r.id, starve: false }));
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

function formatTime(at: number) {
  return new Date(at).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function DopamineFlow({ onExit }: { onExit: () => void }) {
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
      setError("이 사진은 열 수 없어요. JPG나 PNG 사진으로 다시 올려주세요.");
    } finally {
      setLoadingPhoto(false);
    }
  }

  function submitProof() {
    if (!photo || !pick) return;
    const ok = addProof({ at: Date.now(), region: pick.region.id, food: pick.food.name, photo });
    if (ok) setSaved(true);
    else setError("저장 공간이 부족해서 인증샷을 저장하지 못했어요.");
  }

  if (stage === "ready") {
    return (
      <div className="menu-pop mt-8">
        <p className="text-xs font-black uppercase tracking-[0.4em] text-red-500">dopamine mode</p>
        <p className="dopamine-shout mt-4 text-6xl font-black leading-tight text-red-600 break-keep sm:text-7xl">
          준비됐어?!!
        </p>
        <p className="mt-5 text-lg font-extrabold text-red-500 break-keep">심장 터질 준비 됐지?! 🔥🔥🔥</p>
        <p className="mt-2 text-sm font-semibold text-red-300/80 break-keep">
          전국 어디로 튈지 아무도 몰라! 룰렛이 고른 지역, 룰렛이 고른 음식, 무조건 먹고 인증까지 간다!!!
        </p>
        <button
          type="button"
          onClick={() => setStage("spin")}
          className="dopamine-glow mt-8 w-full animate-pulse rounded-full bg-red-600 px-6 py-5 text-2xl font-black text-white transition hover:scale-[1.02] hover:bg-red-500"
        >
          가자아아아!!! 🔥
        </button>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-300"
        >
          ← 무서워요, 돌아갈래요
        </button>
      </div>
    );
  }

  if (stage === "spin") {
    return (
      <div className="menu-pop mt-6">
        <h2 className="text-2xl font-black text-red-500">🇰🇷 전국 랜덤 룰렛</h2>
        <p className="mt-1 text-sm text-zinc-400">17개 시·도 중 오늘의 목적지는?!</p>

        <div className="mt-6 rounded-full bg-red-600/10 p-2">
          <Wheel slices={SLICES} rotation={rotation} pointerClassName="border-t-red-500" />
        </div>

        <div aria-live="polite">
          {showRegion && pick && (
            <div className="menu-pop mt-6 rounded-3xl border border-red-600/40 bg-red-950/60 px-4 py-6">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-400">오늘의 지역</p>
              <p className="dopamine-shout mt-2 text-4xl font-black text-red-500 break-keep">📍 {pick.region.name}</p>
              {showFood ? (
                <div className="menu-pop mt-5 rounded-2xl bg-white/5 px-4 py-5">
                  <p className="text-5xl">{pick.food.emoji}</p>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.3em] text-zinc-400">먹어야 할 음식</p>
                  <p className="mt-1 text-3xl font-extrabold text-white break-keep">{pick.food.name}</p>
                  <a
                    href={`https://map.naver.com/p/search/${encodeURIComponent(`${pick.region.id} ${pick.food.name}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm text-zinc-400 underline underline-offset-4 hover:text-white"
                  >
                    {pick.region.id} {pick.food.name} 맛집 찾기
                  </a>
                </div>
              ) : (
                <p className="mt-5 animate-pulse text-lg font-bold text-red-300">음식 고르는 중... 🥁</p>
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
              📸 먹고 인증샷 찍으러 가기
            </button>
            <button
              type="button"
              onClick={spin}
              className="mt-3 w-full rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-white/10"
            >
              한 번 더 돌리기
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={spin}
            disabled={spinning || showRegion}
            className="dopamine-glow mt-6 w-full rounded-full bg-red-600 px-6 py-4 text-lg font-black text-white transition hover:bg-red-500 disabled:opacity-60"
          >
            {spinning || showRegion ? "두구두구두구... 🔥" : "돌려!!! 🔥"}
          </button>
        )}

        <button
          type="button"
          onClick={onExit}
          disabled={spinning}
          className="mt-4 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-300 disabled:opacity-50"
        >
          ← 처음으로
        </button>
      </div>
    );
  }

  // stage === "proof"
  return (
    <div className="menu-pop mt-6">
      <h2 className="text-2xl font-black text-red-500">📸 인증샷 타임!</h2>
      {pick && (
        <p className="mt-2 text-sm text-zinc-300 break-keep">
          <span className="font-bold text-white">
            {pick.region.id} {pick.food.name}
          </span>
          , 먹었으면 증거를 보여줘!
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
          <img src={photo} alt="내가 먹은 음식 인증샷" className="w-full object-cover" />
          {pick && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-left">
              <p className="text-lg font-black text-white">
                {pick.food.emoji} {pick.food.name}
              </p>
              <p className="text-xs text-zinc-300">📍 {pick.region.name}</p>
            </div>
          )}
          {saved && (
            <div className="absolute right-4 top-4 rotate-12 rounded-xl border-4 border-red-600 bg-black/40 px-3 py-1 text-xl font-black text-red-500">
              인증 완료!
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
          <span className="mt-3 font-bold">{loadingPhoto ? "사진 불러오는 중..." : "사진 찍기 / 앨범에서 고르기"}</span>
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
            다시 고르기
          </button>
          <button
            type="button"
            onClick={submitProof}
            disabled={loadingPhoto}
            className="dopamine-glow flex-1 rounded-full bg-red-600 px-4 py-3 font-black text-white hover:bg-red-500 disabled:opacity-50"
          >
            인증 완료하기 🔥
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
            처음으로
          </button>
          <button
            type="button"
            onClick={again}
            className="dopamine-glow flex-1 rounded-full bg-red-600 px-4 py-3 font-black text-white hover:bg-red-500"
          >
            한 번 더 도파민 🔥
          </button>
        </div>
      )}

      {!saved && (
        <button
          type="button"
          onClick={() => setStage("spin")}
          className="mt-4 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-300"
        >
          ← 룰렛으로 돌아가기
        </button>
      )}

      {proofs.length > 0 && (
        <div className="mt-8 text-left">
          <p className="text-sm font-bold text-zinc-300">🏆 나의 도파민 인증 기록</p>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {proofs.map((p) => (
              <li key={p.at} className="overflow-hidden rounded-xl bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element -- 저장된 data URL 사진 */}
                <img src={p.photo} alt={`${p.region} ${p.food} 인증샷`} className="aspect-square w-full object-cover" />
                <div className="p-1.5">
                  <p className="truncate text-xs font-bold text-zinc-200">{p.food}</p>
                  <p className="truncate text-[10px] text-zinc-500">
                    {p.region} · {formatTime(p.at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
