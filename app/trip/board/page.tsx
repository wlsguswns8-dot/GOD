import type { Metadata } from "next";
import Link from "next/link";
import { REGIONS, findRegionBySlug } from "../../regions";
import { getLang } from "../../_lib/lang";
import { translate } from "../../i18n";
import { BoardShell } from "../../board/BoardShell";
import { TRIP_PAGE_SIZE, listTripPosts, tripBoardIndexable, type TripPostSummary } from "../../_lib/trip-board";
import { nightsLabel } from "../../trip";
import { tx } from "../../trip-text";
import { kstDay } from "../../regions";
import { tripExamples } from "../../trip-examples";
import { peopleText } from "../../trip-text";

export async function generateMetadata({ searchParams }: PageProps<"/trip/board">): Promise<Metadata> {
  const [lang, indexable, params] = await Promise.all([getLang(), tripBoardIndexable(), searchParams]);
  // 글이 적을 때와 지역·쪽 번호로 거른 목록은 검색에 올리지 않는다.
  const filtered = typeof params.region === "string" || typeof params.page === "string";
  return {
    title: `${tx(lang, "boardTitle").replace(/^\S+\s/, "")} | ${translate(lang, "site.name")}`,
    description: "여행 룰렛으로 짠 여행 일정을 나누는 게시판입니다. 지역, 기간, 할 일, 숙소, 음식이 담긴 일정을 보고 그대로 가져가 고쳐 쓸 수 있습니다.",
    alternates: { canonical: "/trip/board" },
    robots: indexable && !filtered ? undefined : { index: false, follow: true },
  };
}

function dateText(ms: number) {
  return new Date(ms).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric" });
}

export default async function TripBoardPage({ searchParams }: PageProps<"/trip/board">) {
  const [lang, params] = await Promise.all([getLang(), searchParams]);
  const region = typeof params.region === "string" ? findRegionBySlug(params.region) : null;
  const page = Math.max(1, Number(typeof params.page === "string" ? params.page : 1) || 1);

  let posts: TripPostSummary[] = [];
  let total = 0;
  try {
    ({ posts, total } = await listTripPosts(page, region?.id ?? null));
  } catch (e) {
    console.error("여행 게시판 불러오기 실패", e);
  }
  const pages = Math.max(1, Math.ceil(total / TRIP_PAGE_SIZE));
  const href = (next: { region?: string | null; page?: number }) => {
    const q = new URLSearchParams();
    const r = next.region === undefined ? region?.slug : next.region;
    if (r) q.set("region", r);
    if (next.page && next.page > 1) q.set("page", String(next.page));
    const s = q.toString();
    return s ? `/trip/board?${s}` : "/trip/board";
  };
  // 운영자 예시 일정. 첫 쪽에서, 고른 지역이 있으면 그 지역 것만 보여 준다.
  const examples = page === 1 ? tripExamples(kstDay()).filter((e) => !region || e.plan.region === region.id) : [];
  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3 py-1.5 text-sm transition ${active ? "bg-bulb font-bold text-night" : "bg-white/10 text-chalk/80 hover:bg-white/15"}`;

  return (
    <BoardShell back={{ href: "/trip", label: `← ${tx(lang, "title")}` }}>
      <h2 className="mt-3 font-display text-3xl">{tx(lang, "boardTitle")}</h2>
      <p className="mt-1 font-hand text-2xl leading-tight break-keep text-bulb">{tx(lang, "boardLead")}</p>

      <Link
        href="/trip"
        className="stool-button mt-4 inline-block rounded-2xl bg-stool px-5 pt-2.5 pb-3 font-display text-lg text-white transition hover:brightness-110"
      >
        {tx(lang, "boardWrite")} →
      </Link>

      {/* 휴대폰에서는 옆으로 밀어서 본다. */}
      <nav className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-2">
        <Link href={href({ region: null })} className={chip(!region)}>
          {tx(lang, "boardAll")}
        </Link>
        {REGIONS.map((r) => (
          <Link key={r.id} href={href({ region: r.slug })} className={chip(region?.id === r.id)}>
            {r.short[lang]}
          </Link>
        ))}
      </nav>

      {examples.length > 0 && (
        <section className="mt-4">
          <h3 className="font-display text-xl">{tx(lang, "exampleTitle")}</h3>
          <p className="mt-1 text-xs text-chalk/60 break-keep">{tx(lang, "exampleNote")}</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {examples.map((e) => {
              const r = REGIONS.find((x) => x.id === e.plan.region);
              return (
                <li key={e.code}>
                  <Link
                    href={`/trip/view?p=${e.code}`}
                    className="block h-full rounded-2xl border border-bulb/30 bg-bulb/5 p-4 transition hover:bg-bulb/10"
                  >
                    <p className="text-xs text-chalk/60">
                      <span className="mr-1.5 rounded bg-bulb px-1.5 py-0.5 font-bold text-night">{tx(lang, "exampleBadge")}</span>
                      📍 {r?.short[lang] ?? e.plan.region} · {nightsLabel(e.plan.nights, lang)} · {peopleText(e.plan, lang)}
                    </p>
                    <h4 className="mt-1.5 font-display text-lg break-keep">{e.title[lang]}</h4>
                    <p className="mt-1 line-clamp-3 text-sm text-chalk/75 break-keep">{e.note[lang]}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {posts.length === 0 ? (
        <p className="mt-8 text-center text-chalk/70">{tx(lang, "boardEmpty")}</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {posts.map((p) => {
            const r = REGIONS.find((x) => x.id === p.region);
            return (
              <li key={p.id}>
                <Link href={`/trip/board/${p.id}`} className="block rounded-2xl bg-black/20 p-4 transition hover:bg-black/35">
                  <p className="text-xs text-chalk/60">
                    📍 {r?.short[lang] ?? p.region} · {nightsLabel(p.nights, lang)}
                  </p>
                  <h3 className="mt-1 font-display text-xl break-keep">{p.title}</h3>
                  {p.excerpt && <p className="mt-1 line-clamp-2 text-sm text-chalk/75 break-keep">{p.excerpt}</p>}
                  <p className="mt-2 text-xs text-chalk/50">
                    {p.nickname} · {dateText(p.createdAt)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          {page > 1 ? <Link href={href({ page: page - 1 })}>{tx(lang, "prevPage")}</Link> : <span />}
          <span className="text-chalk/60">
            {page} / {pages}
          </span>
          {page < pages ? <Link href={href({ page: page + 1 })}>{tx(lang, "nextPage")}</Link> : <span />}
        </div>
      )}
    </BoardShell>
  );
}
