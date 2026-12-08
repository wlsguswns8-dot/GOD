import type { Metadata } from "next";
import Link from "next/link";
import { translate, type L10n, type Lang } from "../i18n";
import { getLang } from "../_lib/lang";
import { db } from "../_lib/db";
import { BoardShell } from "../board/BoardShell";
import { menuLabel, findMenu } from "../menus";
import { REGIONS, findRegionFood, regionHref } from "../regions";

export const metadata: Metadata = {
  title: "이번 달 인기 지역·메뉴 순위 | 랜덤 맛 여행",
  description: "최근 30일 동안 랜덤 맛 여행 룰렛에서 가장 많이 나온 지역, 지역 음식, 메뉴와 인증이 많은 메뉴를 모았어요.",
  alternates: { canonical: "/popular" },
};

const DAYS = 30;

const L = {
  desc: {
    ko: "최근 30일 동안 룰렛에서 많이 나온 지역과 메뉴예요. 한 시간마다 새로 세요.",
    en: "The regions and menus that came up most in the last 30 days. Updated hourly.",
    ja: "最近30日間にルーレットでよく出た地域とメニューです。1時間ごとに更新します。",
    zh: "最近30天轮盘里出现最多的地区和菜单，每小时更新。",
  },
  regions: { ko: "📍 많이 나온 지역", en: "📍 Top regions", ja: "📍 よく出た地域", zh: "📍 热门地区" },
  regionFoods: { ko: "🍜 많이 나온 지역 음식", en: "🍜 Top regional dishes", ja: "🍜 よく出たご当地グルメ", zh: "🍜 热门地方美食" },
  menus: { ko: "🎡 메뉴 룰렛 인기 메뉴", en: "🎡 Top menu roulette picks", ja: "🎡 メニュールーレット人気", zh: "🎡 菜单轮盘热门" },
  proofs: { ko: "📸 인증이 많은 메뉴", en: "📸 Most proof photos", ja: "📸 認証が多いメニュー", zh: "📸 打卡最多" },
  trips: { ko: "🗺️ 여행 게시판 인기 지역", en: "🗺️ Popular trip regions", ja: "🗺️ 旅行掲示板の人気地域", zh: "🗺️ 旅行版热门地区" },
  times: { ko: "{n}번", en: "×{n}", ja: "{n}回", zh: "{n}次" },
  posts: { ko: "인증 {n}개 · ★{r}", en: "{n} posts · ★{r}", ja: "認証{n}件・★{r}", zh: "{n}条 · ★{r}" },
  empty: {
    ko: "아직 모이는 중이에요. 룰렛을 돌리면 여기에 순위가 쌓여요!",
    en: "Still collecting. Spin the roulette and the ranking will fill up!",
    ja: "まだ集計中です。ルーレットを回すとランキングがたまります！",
    zh: "还在统计中。转动轮盘，排行就会出现！",
  },
  none: { ko: "아직 없어요", en: "Nothing yet", ja: "まだありません", zh: "暂无" },
  spin: { ko: "🎡 나도 돌려보기", en: "🎡 Spin it", ja: "🎡 回してみる", zh: "🎡 我也转一转" },
} satisfies Record<string, L10n>;

type Item = { key: string; label: string; href?: string; meta: string };

function fill(text: string, vars: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}

async function loadRanking(lang: Lang) {
  const sql = await db();
  const since = new Date(Date.now() - DAYS * 86_400_000);
  const [regions, regionFoods, menus, proofs, trips] = await Promise.all([
    sql<{ region: string; n: number }[]>`
      select region, count(*)::int as n from missions
      where region is not null and created_at > ${since}
      group by region order by n desc, region limit 10`,
    sql<{ region: string; menu_name: string; n: number }[]>`
      select region, menu_name, count(*)::int as n from missions
      where region is not null and created_at > ${since}
      group by region, menu_name order by n desc, menu_name limit 10`,
    sql<{ menu_name: string; n: number }[]>`
      select menu_name, count(*)::int as n from missions
      where region is null and created_at > ${since}
      group by menu_name order by n desc, menu_name limit 10`,
    sql<{ menu_name: string; region: string; n: number; r: number }[]>`
      select menu_name, region, count(*)::int as n, round(avg(rating)::numeric, 1)::float as r from posts
      where not hidden and created_at > ${since}
      group by menu_name, region order by n desc, r desc limit 5`,
    sql<{ region: string; n: number }[]>`
      select region, count(*)::int as n from trip_posts
      where created_at > ${since}
      group by region order by n desc, region limit 5`,
  ]);
  const times = (n: number) => fill(L.times[lang], { n });
  const regionName = (id: string) => REGIONS.find((r) => r.id === id)?.name[lang] ?? id;
  return {
    regions: regions.map((r): Item => ({ key: r.region, label: regionName(r.region), href: regionHref(r.region), meta: times(r.n) })),
    regionFoods: regionFoods.map((r): Item => {
      const found = findRegionFood(r.region, r.menu_name);
      return {
        key: `${r.region}|${r.menu_name}`,
        label: found ? `${found.food.emoji} ${found.food.name[lang]} · ${found.region.short[lang]}` : `${r.menu_name} · ${r.region}`,
        href: regionHref(r.region),
        meta: times(r.n),
      };
    }),
    menus: menus.map((r): Item => ({
      key: r.menu_name,
      label: `${findMenu(r.menu_name)?.emoji ?? "🍽️"} ${menuLabel(r.menu_name, lang)}`,
      meta: times(r.n),
    })),
    proofs: proofs.map((r): Item => ({
      key: `${r.region}|${r.menu_name}`,
      label: `${menuLabel(r.menu_name, lang)} · ${regionName(r.region)}`,
      meta: fill(L.posts[lang], { n: r.n, r: r.r }),
    })),
    trips: trips.map((r): Item => ({ key: r.region, label: regionName(r.region), href: `/trip/board?region=${encodeURIComponent(r.region)}`, meta: times(r.n) })),
  };
}

function Ranking({ title, items, lang }: { title: string; items: Item[]; lang: Lang }) {
  return (
    <section className="mt-6 rounded-2xl bg-black/20 p-4 text-left">
      <h3 className="font-display text-2xl">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-chalk/55">{L.none[lang]}</p>
      ) : (
        <ol className="mt-3 grid gap-1.5">
          {items.map((item, i) => (
            <li key={item.key} className="flex items-center gap-3 rounded-xl bg-black/20 px-3 py-2">
              <span className={`w-7 shrink-0 text-center font-display text-lg ${i < 3 ? "text-bulb" : "text-chalk/60"}`}>
                {i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}
              </span>
              <span className="min-w-0 flex-1 font-semibold break-keep">
                {item.href ? (
                  <Link href={item.href} className="underline-offset-4 hover:underline">
                    {item.label}
                  </Link>
                ) : (
                  item.label
                )}
              </span>
              <span className="shrink-0 text-sm text-chalk/60">{item.meta}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** 최근 30일 룰렛 결과를 모은 인기 순위. 회원 개인은 드러나지 않고 개수만 센다. */
export default async function PopularPage() {
  const lang = await getLang();
  const data = await loadRanking(lang).catch((e) => {
    console.error("인기 순위 불러오기 실패", e);
    return null;
  });
  const total = data ? Object.values(data).reduce((n, list) => n + list.length, 0) : 0;

  return (
    <BoardShell back={{ href: "/", label: `← ${translate(lang, "nav.home")}` }}>
      <h2 className="mt-3 font-display text-3xl">{translate(lang, "page.popular")}</h2>
      <p className="mt-1 text-sm leading-6 break-keep text-chalk/70">{L.desc[lang]}</p>

      {!data || total === 0 ? (
        <p className="mt-6 rounded-2xl bg-black/20 px-4 py-8 text-center break-keep">{L.empty[lang]}</p>
      ) : (
        <>
          <Ranking title={L.regions[lang]} items={data.regions} lang={lang} />
          <Ranking title={L.regionFoods[lang]} items={data.regionFoods} lang={lang} />
          <Ranking title={L.menus[lang]} items={data.menus} lang={lang} />
          <Ranking title={L.proofs[lang]} items={data.proofs} lang={lang} />
          <Ranking title={L.trips[lang]} items={data.trips} lang={lang} />
        </>
      )}

      <p className="mt-8 text-center">
        <Link href="/" className="rounded-2xl bg-stool px-6 py-3 font-display text-xl text-white transition hover:brightness-110">
          {L.spin[lang]}
        </Link>
      </p>
    </BoardShell>
  );
}
