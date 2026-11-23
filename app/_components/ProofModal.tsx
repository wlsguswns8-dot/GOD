"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { PROOF_BONUS_DAILY_MAX } from "../menus";
import Link from "next/link";
import { CONTENT_MAX, STORE_MAX, foodInfo, type Mission } from "../board";
import { REGIONS } from "../regions";
import { createPost } from "../_actions/board";
import { preparePhoto } from "./photo";
import { useLang } from "./LangProvider";

type Props = {
  mission: Mission;
  /** 글이 올라가면 바로 부른다. 부모는 인증 대기를 푼다. */
  onPosted: (bonus: boolean) => void;
  onClose: () => void;
};

const input =
  "w-full rounded-xl border-2 border-transparent bg-chalk px-4 py-3 text-base text-night outline-none transition placeholder:text-night/45 focus:border-bulb";
const label = "mb-1.5 block text-left text-sm font-semibold";

/** 미리보기용 data URL. 따로 해제할 필요가 없다. */
function dataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** 룰렛이 고른 음식을 먹고 인증샷과 후기를 올리는 창 */
export function ProofModal({ mission, onPosted, onClose }: Props) {
  const { lang, t } = useLang();
  const food = foodInfo(mission.menuName, mission.region);
  const fileInput = useRef<HTMLInputElement>(null);

  const [photo, setPhoto] = useState<{ photo: Blob; thumb: Blob; preview: string } | null>(null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [store, setStore] = useState("");
  const [region, setRegion] = useState(mission.region ?? "");
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [postedId, setPostedId] = useState<number | null>(null);
  // 올린 뒤 일반 룰렛 보너스를 받았는지 (하루 상한을 넘으면 못 받는다)
  const [bonus, setBonus] = useState(false);
  const [pending, startTransition] = useTransition();

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setLoadingPhoto(true);
    try {
      const ready = await preparePhoto(file);
      setPhoto({ ...ready, preview: await dataUrl(ready.photo) });
    } catch {
      setError(t("dop.badPhoto"));
    } finally {
      setLoadingPhoto(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!photo) return setError(t("err.needPhoto"));
    if (!region) return setError(t("err.region"));
    if (rating === 0) return setError(t("err.rating"));
    setError(null);

    const form = new FormData();
    form.set("missionId", String(mission.id));
    form.set("store", store);
    form.set("region", region);
    form.set("rating", String(rating));
    form.set("content", content);
    form.set("photo", photo.photo, "photo.jpg");
    form.set("thumb", photo.thumb, "thumb.jpg");
    startTransition(async () => {
      try {
        const res = await createPost(form);
        if (res.ok) {
          setPostedId(res.postId);
          setBonus(res.bonus);
          onPosted(res.bonus);
        } else setError(res.message);
      } catch {
        setError(t("err.network"));
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-title"
    >
      <div className="menu-pop flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-[5px] border-[#0f2a20] bg-board text-chalk shadow-2xl sm:rounded-3xl">
        <header className="tarp-cloth flex items-center justify-between gap-3 px-5 py-3">
          <h2 id="proof-title" className="font-display text-xl">
            {postedId ? t("proof.done") : t("proof.title")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label={t("hist.close")}
            className="rounded-full px-2 text-2xl leading-none hover:bg-black/15 disabled:opacity-50"
          >
            ×
          </button>
        </header>

        {postedId ? (
          <div className="p-6 text-center">
            <p className="text-6xl">🎉</p>
            <p className="mt-4 break-keep text-chalk/85">{t("proof.doneText")}</p>
            <p
              className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold break-keep ${
                bonus ? "bg-bulb text-night" : "bg-black/25 text-chalk/75"
              }`}
            >
              {bonus ? t("proof.bonusGot") : t("proof.bonusCap", { max: PROOF_BONUS_DAILY_MAX })}
            </p>
            <div className="mt-6 grid gap-2">
              <Link
                href={`/board/${postedId}`}
                className="stool-button rounded-2xl bg-stool px-6 pt-3 pb-4 font-display text-xl text-white hover:brightness-110"
              >
                {t("proof.view")}
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="py-2 text-sm text-chalk/70 underline underline-offset-4"
              >
                {t("hist.close")}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4 overflow-y-auto p-5">
            <div className="rounded-2xl bg-black/20 px-4 py-3 text-center">
              <p className="text-xs text-chalk/60">{t("proof.food")}</p>
              <p className="mt-1 font-display text-2xl break-keep">
                {food.emoji} {food.label[lang]}
              </p>
            </div>

            <div>
              <span className={label}>{t("proof.photo")}</span>
              <input ref={fileInput} type="file" accept="image/*" onChange={onFile} className="hidden" />
              {photo ? (
                <div className="relative overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element -- 아직 올리지 않은 미리보기 사진 */}
                  <img src={photo.preview} alt={t("board.photoAlt", { food: food.label[lang] })} className="w-full" />
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    disabled={loadingPhoto || pending}
                    className="absolute right-3 bottom-3 rounded-full bg-black/60 px-3 py-1.5 text-sm font-semibold text-white hover:bg-black/75"
                  >
                    {t("dop.repick")}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={loadingPhoto}
                  className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-chalk/35 px-4 py-10 transition hover:border-bulb disabled:opacity-60"
                >
                  <span className="text-5xl">📷</span>
                  <span className="mt-2 font-bold">{loadingPhoto ? t("dop.loadingPhoto") : t("dop.pickPhoto")}</span>
                </button>
              )}
            </div>

            <div>
              <label htmlFor="proof-store" className={label}>
                {t("proof.store")}
              </label>
              <input
                id="proof-store"
                value={store}
                onChange={(e) => setStore(e.target.value)}
                maxLength={STORE_MAX}
                placeholder={t("proof.storePlaceholder")}
                required
                className={input}
              />
            </div>

            <div>
              <label htmlFor="proof-region" className={label}>
                {t("proof.region")}
              </label>
              <select
                id="proof-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                disabled={!!mission.region}
                required
                className={`${input} disabled:opacity-80`}
              >
                <option value="">{t("proof.regionPick")}</option>
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name[lang]}
                  </option>
                ))}
              </select>
              {mission.region && <p className="mt-1 text-left text-xs text-chalk/60">{t("proof.regionFixed")}</p>}
            </div>

            <fieldset>
              <legend className={label}>{t("proof.rating")}</legend>
              <div className="flex justify-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={t("proof.stars", { n })}
                    aria-pressed={rating === n}
                    className={`text-4xl transition hover:scale-110 ${n <= rating ? "text-bulb" : "text-chalk/25"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="proof-content" className={label}>
                {t("proof.content")}
              </label>
              <textarea
                id="proof-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={CONTENT_MAX}
                rows={4}
                placeholder={t("proof.contentPlaceholder")}
                required
                className={`${input} resize-none`}
              />
              <p className="mt-1 text-right text-xs text-chalk/50">
                {content.length}/{CONTENT_MAX}
              </p>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending || loadingPhoto}
              className="stool-button w-full rounded-2xl bg-stool px-6 pt-3.5 pb-4.5 font-display text-xl text-white transition hover:brightness-110 disabled:opacity-50"
            >
              {pending ? t("proof.submitting") : t("proof.submit")}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="-mt-1 text-sm text-chalk/60 underline underline-offset-4 hover:text-chalk"
            >
              {t("proof.later")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
