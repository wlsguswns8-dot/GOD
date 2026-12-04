import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { REGIONS, findRegionBySlug } from "../../regions";
import { REGION_GUIDES, REGION_GUIDES_UPDATED } from "../../region-guides";
import { foodInfo } from "../../board";
import { translate, type MessageKey } from "../../i18n";
import { mapSearchUrl } from "../../format";
import { getLang } from "../../_lib/lang";
import { listRegionPosts, type PostSummary } from "../../_lib/board-data";
import { SITE_NAME } from "../../site";
import { OWNER } from "../../owner";
import { BoardShell } from "../../board/BoardShell";
import { Stars } from "../../board/Stars";

export const dynamicParams = false;

export function generateStaticParams() {
  return REGIONS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/regions/[slug]">): Promise<Metadata> {
  const region = findRegionBySlug((await params).slug);
  if (!region) return {};
  const foods = region.foods.map((f) => f.name.ko);
  const title = `${region.name.ko} 대표 음식 ${foods.length}가지`;
  const description = `${region.name.ko}에 가면 먹어 볼 만한 ${foods.slice(0, 4).join(", ")} 등 대표 음식의 맛과 먹는 법, 여행 팁을 소개합니다.`;
  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: `/regions/${region.slug}` },
    openGraph: { type: "article", title, description, modifiedTime: REGION_GUIDES_UPDATED },
  };
}

export default async function RegionPage({ params }: PageProps<"/regions/[slug]">) {
  const region = findRegionBySlug((await params).slug);
  const guide = region && REGION_GUIDES[region.id];
  if (!region || !guide) notFound();
  const lang = await getLang();
  const t = (key: MessageKey) => translate(lang, key);
  const koOnly = t("page.koOnly");

  let posts: PostSummary[] = [];
  try {
    posts = await listRegionPosts(region.id);
  } catch (e) {
    console.error("지역 인증 글 불러오기 실패", e);
  }

  // 다음 지역 세 곳을 이어서 보여준다. 끝에 닿으면 처음으로 돌아간다.
  const index = REGIONS.indexOf(region);
  const others = [1, 2, 3].map((n) => REGIONS[(index + n) % REGIONS.length]);

  return (
    <BoardShell back={{ href: "/regions", label: t("page.allRegions") }}>
      <article lang="ko">
        <p className="mt-4 text-4xl" aria-hidden="true">
          📍
        </p>
        <h2 className="mt-2 font-display text-3xl leading-tight break-keep">
          {region.name.ko} 대표 음식 {region.foods.length}가지
        </h2>
        {lang !== "ko" && (
          <p lang={lang} className="mt-1 text-sm text-chalk/70">
            {region.name[lang]}
          </p>
        )}
        <p className="mt-2 text-xs text-chalk/55">
          <time dateTime={REGION_GUIDES_UPDATED}>{REGION_GUIDES_UPDATED}</time> · {OWNER}
        </p>
        {koOnly && (
          <p lang={lang} className="mt-2 text-xs text-chalk/55">
            {koOnly}
          </p>
        )}

        <div className="mt-6 space-y-4 text-left text-[15px] leading-7 text-chalk/90 break-keep">
          {guide.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {/* 목차: 음식 이름을 누르면 그 설명으로 내려간다. */}
        <nav aria-label={t("page.regionFoods")} className="mt-6 flex flex-wrap gap-2 text-sm">
          {region.foods.map((f, i) => (
            <a key={f.name.ko} href={`#food-${i + 1}`} className="rounded-full bg-black/25 px-3 py-1.5 hover:bg-black/40">
              {f.emoji} {f.name.ko}
            </a>
          ))}
        </nav>

        {region.foods.map((f, i) => (
          <section key={f.name.ko} id={`food-${i + 1}`} className="mt-8 scroll-mt-4 text-left">
            <h3 className="font-display text-2xl break-keep">
              {f.emoji} {f.name.ko}
            </h3>
            {lang !== "ko" && (
              <p lang={lang} className="text-sm text-chalk/70">
                {f.name[lang]}
              </p>
            )}
            <div className="mt-3 space-y-3 text-[15px] leading-7 text-chalk/90 break-keep">
              {(guide.foods[f.name.ko] ?? []).map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </div>
            <a
              href={mapSearchUrl(`${region.id} ${f.name.ko}`, lang)}
              target="_blank"
              rel="noopener noreferrer"
              lang={lang}
              className="mt-2 inline-block text-sm font-semibold text-bulb underline-offset-4 hover:underline"
            >
              {t("page.findOnMap")}
            </a>
          </section>
        ))}

        <section className="mt-10 rounded-2xl bg-black/20 p-4 text-left">
          <h3 lang={lang} className="font-display text-xl">
            🧭 {t("page.regionTips")}
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-chalk/90 break-keep marker:text-bulb">
            {guide.tips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </section>
        <p lang={lang} className="mt-3 text-xs text-chalk/55 break-keep">
          {t("page.regionNote")}
        </p>
      </article>

      {posts.length > 0 && (
        <section className="mt-8">
          <h3 lang={lang} className="font-display text-lg">
            📸 {t("page.regionPosts")}
          </h3>
          <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {posts.map((p) => {
              const food = foodInfo(p.menu_name, p.region);
              return (
                <li key={p.id}>
                  <Link
                    href={`/board/${p.id}`}
                    className="block h-full overflow-hidden rounded-xl bg-black/25 transition hover:-translate-y-0.5 hover:bg-black/35"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- DB 에서 바로 내려주는 이미 줄인 사진 */}
                    <img
                      src={`/board/photo/${p.id}?s=thumb`}
                      alt={translate(lang, "board.photoAlt", { food: food.label[lang] })}
                      width={360}
                      height={360}
                      loading="lazy"
                      className="aspect-square w-full bg-black/30 object-cover"
                    />
                    <div className="p-2 text-left">
                      <p className="truncate font-display text-sm">
                        {food.emoji} {food.label[lang]}
                      </p>
                      <p className="truncate text-[11px] text-chalk/70">{p.store_name}</p>
                      <Stars value={p.rating} label={translate(lang, "board.rating", { n: p.rating })} className="text-xs" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <Link
        href="/"
        className="stool-button mt-8 block rounded-2xl bg-stool px-6 pt-3 pb-4 text-center font-display text-xl text-white hover:brightness-110"
      >
        {t("page.tryRoulette")}
      </Link>

      <nav aria-label={t("page.otherRegions")} className="mt-8">
        <h3 className="font-display text-lg">{t("page.otherRegions")}</h3>
        <ul className="mt-2 grid gap-2">
          {others.map((r) => (
            <li key={r.slug}>
              <Link
                href={`/regions/${r.slug}`}
                className="block rounded-xl bg-black/20 px-4 py-3 text-sm font-semibold break-keep transition hover:bg-black/35"
              >
                📍 {r.name[lang]} · {r.foods.slice(0, 3).map((f) => f.name[lang]).join(", ")}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </BoardShell>
  );
}
