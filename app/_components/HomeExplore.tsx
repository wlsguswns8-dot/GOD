import Link from "next/link";
import { GUIDES } from "../guides";
import { foodInfo, regionLabel } from "../board";
import { translate, type MessageKey } from "../i18n";
import { getLang } from "../_lib/lang";
import { listPosts, type PostSummary } from "../_lib/board-data";
import { Stars } from "../board/Stars";
import { PopularPosts } from "../board/PopularPosts";
import { tx } from "../trip-text";

const RECENT_POSTS = 10;

const card =
  "rounded-[28px] border-[6px] border-[#0f2a20] bg-board p-5 text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] sm:p-6";

/**
 * 로그인 전 첫 화면 아래. 왼쪽은 사이트 소개와 읽을거리, 오른쪽은 인증 게시판 최신 글.
 * 로그인하지 않은 방문자와 검색엔진이 보는 내용이다.
 */
export async function HomeExplore() {
  const lang = await getLang();
  const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
  const pill = "rounded-full bg-black/25 px-4 py-2 font-semibold transition hover:bg-black/40";

  let posts: PostSummary[] = [];
  try {
    posts = (await listPosts("", 1)).posts.slice(0, RECENT_POSTS);
  } catch (e) {
    console.error("첫 화면 인증 글 불러오기 실패", e);
  }

  return (
    <div className="relative z-10 mx-4 mt-6 grid w-[calc(100%-2rem)] max-w-5xl gap-5 md:grid-cols-2 md:items-start">
      <section className={card}>
        <h2 className="font-display text-2xl">{t("home.exploreTitle")}</h2>
        <p className="mt-2 text-[15px] leading-7 font-semibold text-chalk break-keep">{t("home.about")}</p>

        <nav className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link href="/trip" className="rounded-full bg-bulb px-4 py-2 font-bold text-night transition hover:brightness-110">
            {tx(lang, "title")}
          </Link>
          <Link href="/guide" className={pill}>
            {t("page.guide")}
          </Link>
          <Link href="/menus" className={pill}>
            {t("page.menus")}
          </Link>
          <Link href="/regions" className={pill}>
            {t("page.regions")}
          </Link>
          <Link href="/popular" className={pill}>
            {t("page.popular")}
          </Link>
          <Link href="/dex" className={pill}>
            {t("page.dex")}
          </Link>
        </nav>

        {/* 접혀 있어도 글 목록은 HTML 에 남아 검색엔진이 읽는다. */}
        <details className="group mt-4">
          <summary className="cursor-pointer list-none rounded-xl border-2 border-dashed border-bulb/50 px-4 py-2.5 text-center text-sm font-semibold text-bulb transition hover:border-bulb [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{t("home.guidesOpen")}</span>
            <span className="hidden group-open:inline">{t("home.guidesClose")}</span>
          </summary>
          <ul lang="ko" className="mt-3 grid gap-2">
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guide/${g.slug}`}
                  className="block rounded-xl bg-black/20 px-4 py-3 transition hover:bg-black/35"
                >
                  <span className="font-semibold break-keep">
                    {g.emoji} {g.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-chalk/70 break-keep">{g.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </section>

      <section className={card}>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl">{t("board.title")}</h2>
          <Link href="/board" className="shrink-0 text-sm font-semibold text-bulb underline-offset-4 hover:underline">
            {t("home.recentMore")}
          </Link>
        </div>
        <PopularPosts lang={lang} />

        {posts.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-black/20 px-4 py-10 text-center text-sm text-chalk/70 break-keep">
            {t("board.empty")}
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-2.5">
            {posts.map((p) => {
              const food = foodInfo(p.menu_name, p.region);
              return (
                <li key={p.id}>
                  <Link
                    href={`/board/${p.id}`}
                    className="block h-full overflow-hidden rounded-xl bg-black/25 transition hover:-translate-y-0.5 hover:bg-black/35"
                  >
                    <div className="relative aspect-square bg-black/30">
                      {/* eslint-disable-next-line @next/next/no-img-element -- DB 에서 바로 내려주는 이미 줄인 사진 */}
                      <img
                        src={`/board/photo/${p.id}?s=thumb`}
                        alt={t("board.photoAlt", { food: food.label[lang] })}
                        width={360}
                        height={360}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {p.dopamine && (
                        <span className="absolute top-1.5 left-1.5 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          {t("board.dopamine")}
                        </span>
                      )}
                    </div>
                    <div className="p-2">
                      <p className="truncate font-display text-sm">
                        {food.emoji} {food.label[lang]}
                      </p>
                      <p className="truncate text-[11px] text-chalk/70">
                        📍 {regionLabel(p.region, lang)} · {p.store_name}
                      </p>
                      <Stars value={p.rating} label={t("board.rating", { n: p.rating })} className="text-xs" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
