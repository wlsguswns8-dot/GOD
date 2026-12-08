import type { Metadata } from "next";
import { translate } from "../i18n";
import { getLang } from "../_lib/lang";
import { BoardShell } from "../board/BoardShell";
import { FoodDex } from "../_components/FoodDex";

export const metadata: Metadata = {
  title: "먹어본 지역 음식 도감 | 랜덤 맛 여행",
  description: "전국 시·도 대표 음식을 먹어볼 때마다 체크하고, 지역을 다 채우면 도장을 받는 나만의 맛 도감이에요.",
  alternates: { canonical: "/dex" },
};

/** 먹어본 지역 음식 도감. 내용은 브라우저에 저장돼서 화면은 브라우저에서 채운다. */
export default async function DexPage() {
  const lang = await getLang();
  return (
    <BoardShell back={{ href: "/", label: `← ${translate(lang, "nav.home")}` }}>
      <h2 className="mt-3 font-display text-3xl">{translate(lang, "page.dex")}</h2>
      <FoodDex />
    </BoardShell>
  );
}
