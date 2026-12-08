import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { foodInfo, regionLabel } from "../board";
import { translate, type MessageKey } from "../i18n";
import { getLang } from "../_lib/lang";
import { boardIndexable, formatDate, listPosts, type PostSummary } from "../_lib/board-data";
import { BoardShell } from "./BoardShell";
import { Stars } from "./Stars";
import { PopularPosts } from "./PopularPosts";

export async function generateMetadata({ searchParams }: PageProps<"/board">): Promise<Metadata> {
  const [lang, indexable, params] = await Promise.all([getLang(), boardIndexable(), searchParams]);
  // 글이 적을 때와 검색 결과 화면은 검색엔진에 올리지 않는다. 링크는 계속 따라가게 둔다.
  const isSearch = typeof params.q === "string" && params.q.trim() !== "";
  return {
    title: `${translate(lang, "board.title").replace(/^\S+\s/, "")} | ${translate(lang, "site.name")}`,
    description: translate(lang, "board.desc"),
    alternates: { canonical: "/board" },
    robots: indexable && !isSearch ? undefined : { index: false, follow: true },
  };
}

export default async function BoardPage({ searchParams }: PageProps<"/board">) {
  const lang = await getLang();
  const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
  const params = await searchParams;
  const q = (typeof params.q === "string" ? params.q : "").trim().slice(0, 50);
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);

  let posts: PostSummary[] = [];
  let hasNext = false;
  let failed = false;
  try {
    ({ posts, hasNext } = await listPosts(q, page));
  } catch (e) {
    console.error("게시판 불러오기 실패", e);
    failed = true;
  }

  const pageHref = (n: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (n > 1) sp.set("page", String(n));
    const s = sp.toString();
    return s ? `/board?${s}` : "/board";
  };

  return (
    <BoardShell back={{ href: "/", label: t("board.home") }}>
      <h2 className="mt-3 font-display text-3xl">{t("board.title")}</h2>
      <p className="mt-1 font-hand text-2xl leading-tight break-keep text-bulb">{t("board.desc")}</p>
      {!q && page === 1 && <PopularPosts lang={lang} />}

      <Form action="/board" className="mt-5 flex gap-2" role="search">
        <input
          key={q}
          name="q"
          type="search"
          defaultValue={q}
          maxLength={50}
          placeholder={t("board.searchPlaceholder")}
          aria-label={t("board.searchPlaceholder")}
          className="min-w-0 flex-1 rounded-xl border-2 border-transparent bg-chalk px-4 py-3 text-base text-night outline-none placeholder:text-night/45 focus:border-bulb"
        />
        <button
          type="submit"
          className="stool-button shrink-0 rounded-xl bg-stool px-5 pb-1 font-display text-lg text-white hover:brightness-110"
        >
          {t("board.search")}
        </button>
      </Form>

      {q && (
        <p className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold">{t("board.results", { q })}</span>
          <Link href="/board" className="text-chalk/60 underline underline-offset-4 hover:text-chalk">
            {t("board.all")}
          </Link>
        </p>
      )}

      {failed ? (
        <p className="mt-8 rounded-2xl bg-black/20 px-4 py-12 text-center text-sm text-red-300">{t("err.server")}</p>
      ) : posts.length === 0 ? (
        <p className="mt-8 rounded-2xl bg-black/20 px-4 py-12 text-center text-sm text-chalk/65 break-keep">
          {q ? t("board.noResult") : t("board.empty")}
        </p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {posts.map((p) => {
            const food = foodInfo(p.menu_name, p.region);
            return (
              <li key={p.id}>
                <Link
                  href={`/board/${p.id}`}
                  className="block h-full overflow-hidden rounded-2xl bg-black/25 text-left transition hover:-translate-y-0.5 hover:bg-black/35"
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
                      <span className="absolute top-2 left-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        {t("board.dopamine")}
                      </span>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="truncate font-display text-base">
                      {food.emoji} {food.label[lang]}
                    </p>
                    <p className="truncate text-xs text-chalk/75">
                      📍 {regionLabel(p.region, lang)} · {p.store_name}
                    </p>
                    <Stars value={p.rating} label={t("board.rating", { n: p.rating })} caption={t("board.ratingBy")} className="mt-1 text-sm" />
                    <div className="mt-1 flex items-center justify-between gap-1 text-[11px] text-chalk/60">
                      <span className="truncate">{p.nickname}</span>
                      <time dateTime={p.created_at.toISOString()} className="shrink-0">
                        {formatDate(p.created_at, lang)}
                      </time>
                    </div>
                    <p className="mt-0.5 text-[11px] text-chalk/60">
                      <span aria-label={t("board.likes", { n: p.likes })}>♥ {p.likes}</span>
                      {" · "}
                      <span aria-label={t("board.comments", { n: p.comments })}>💬 {p.comments}</span>
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {(page > 1 || hasNext) && (
        <nav className="mt-6 flex items-center justify-between text-sm font-semibold">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className="rounded-full px-3 py-1.5 hover:bg-white/10">
              {t("board.prev")}
            </Link>
          ) : (
            <span />
          )}
          <span className="text-chalk/50">{page}</span>
          {hasNext ? (
            <Link href={pageHref(page + 1)} className="rounded-full px-3 py-1.5 hover:bg-white/10">
              {t("board.next")}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </BoardShell>
  );
}
