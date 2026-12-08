import type { Lang } from "../i18n";
import { findRegion, nightsLabel, type Plan } from "../trip";
import { tx } from "../trip-text";

/** "🖼️ 일정표 이미지 저장". 서버가 그린 세로 일정표 그림을 내려받는다. 훅이 없어 어느 화면에서나 쓴다. */
export function SaveImage({ plan, code, lang }: { plan: Plan; code: string; lang: Lang }) {
  const name = `${findRegion(plan.region)?.short.ko ?? "trip"}-${nightsLabel(plan.nights, "ko")}.png`.replace(/\s+/g, "");
  return (
    <div className="mt-3 text-center">
      <a
        href={`/trip/img?s=card&l=${lang}&p=${code}`}
        download={name}
        target="_blank"
        rel="noopener"
        className="block w-full rounded-2xl bg-white/10 px-4 py-3 font-semibold transition hover:bg-white/15"
      >
        {tx(lang, "imgSave")}
      </a>
      <p className="mt-1 text-xs text-chalk/55">{tx(lang, "imgNote")}</p>
    </div>
  );
}
