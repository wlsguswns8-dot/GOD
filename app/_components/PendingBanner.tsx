"use client";

import { foodInfo, type Mission } from "../board";
import { PROOF_BONUS_DAILY_MAX } from "../menus";
import { useLang } from "./LangProvider";

/** 인증 대기 중인 음식을 알려 주고 인증하거나 넘기게 한다. */
export function PendingBanner({
  mission,
  busy,
  onProof,
  onSkip,
}: {
  mission: Mission;
  busy: boolean;
  onProof: () => void;
  onSkip: () => void;
}) {
  const { lang, t } = useLang();
  const food = foodInfo(mission.menuName, mission.region);

  return (
    <div className="menu-pop mt-5 rounded-2xl border-2 border-dashed border-bulb/70 bg-black/25 px-4 py-4 text-center">
      <p className="text-xs font-bold text-bulb">{t("mission.pending")}</p>
      <p className="mt-1 font-display text-2xl break-keep">
        {food.emoji} {food.label[lang]}
      </p>
      <p className="mt-1 text-xs break-keep text-chalk/65">{t("mission.pendingText")}</p>
      <p className="mt-2 text-sm font-bold text-bulb break-keep">
        {t("proof.bonusHint", { max: PROOF_BONUS_DAILY_MAX })}
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onProof}
          disabled={busy}
          className="stool-button rounded-xl bg-stool px-4 pt-2 pb-3 font-display text-white hover:brightness-110 disabled:opacity-50"
        >
          {t("mission.proof")}
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(t("mission.skipConfirm", { food: food.label[lang] }))) onSkip();
          }}
          disabled={busy}
          className="rounded-xl border-2 border-chalk/30 px-4 py-2 text-sm font-semibold hover:border-chalk/60 disabled:opacity-50"
        >
          {t("mission.skip")}
        </button>
      </div>
    </div>
  );
}
