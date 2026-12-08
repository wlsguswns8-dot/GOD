import Link from "next/link";
import type { L10n } from "./i18n";
import { getLang } from "./_lib/lang";
import { BoardShell } from "./board/BoardShell";

const L = {
  title: { ko: "길을 잃었어요", en: "You've wandered off the map", ja: "道に迷いました", zh: "迷路了" },
  desc: {
    ko: "찾는 페이지가 없거나 주소가 바뀌었어요. 이럴 땐 룰렛에 맡겨 보는 건 어때요?",
    en: "This page doesn't exist or has moved. Why not let the roulette decide?",
    ja: "お探しのページはないか、アドレスが変わりました。ルーレットにおまかせしませんか？",
    zh: "页面不存在或地址已更改。不如交给轮盘来决定？",
  },
  home: { ko: "🎡 룰렛 돌리러 가기", en: "🎡 Go spin the roulette", ja: "🎡 ルーレットを回す", zh: "🎡 去转轮盘" },
  trip: { ko: "🗺️ 여행 룰렛", en: "🗺️ Trip roulette", ja: "🗺️ 旅行ルーレット", zh: "🗺️ 旅行轮盘" },
  guide: { ko: "📖 음식 가이드", en: "📖 Food guides", ja: "📖 料理ガイド", zh: "📖 美食指南" },
  regions: { ko: "🗾 지역 대표 음식", en: "🗾 Regional food", ja: "🗾 ご当地グルメ", zh: "🗾 地方美食" },
} satisfies Record<string, L10n>;

/** 없는 주소로 들어왔을 때 나오는 화면 */
export default async function NotFound() {
  const lang = await getLang();
  const pill = "rounded-full bg-black/25 px-4 py-2 text-sm hover:bg-black/40";
  return (
    <BoardShell back={{ href: "/", label: "← 랜덤 맛 여행" }}>
      <div className="mt-10 text-center">
        <p className="text-7xl">🧭</p>
        <h2 className="mt-4 font-display text-3xl">{L.title[lang]}</h2>
        <p className="mt-2 text-sm leading-6 break-keep text-chalk/70">{L.desc[lang]}</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-2xl bg-stool px-6 py-3 font-display text-xl text-white transition hover:brightness-110"
        >
          {L.home[lang]}
        </Link>
        <nav className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/trip" className={pill}>
            {L.trip[lang]}
          </Link>
          <Link href="/guide" className={pill}>
            {L.guide[lang]}
          </Link>
          <Link href="/regions" className={pill}>
            {L.regions[lang]}
          </Link>
        </nav>
      </div>
    </BoardShell>
  );
}
