import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, findGuide } from "../../guides";
import { translate, type MessageKey } from "../../i18n";
import { getLang } from "../../_lib/lang";
import { SITE_NAME } from "../../site";
import { OWNER } from "../../owner";
import { BoardShell } from "../../board/BoardShell";
import { Prose } from "../../_components/Prose";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guide/[slug]">): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  if (!guide) return {};
  return {
    title: `${guide.title} | ${SITE_NAME}`,
    description: guide.description,
    alternates: { canonical: `/guide/${guide.slug}` },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.description,
      publishedTime: guide.date,
      modifiedTime: guide.updated ?? guide.date,
    },
  };
}

export default async function GuidePage({ params }: PageProps<"/guide/[slug]">) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  const lang = await getLang();
  const t = (key: MessageKey) => translate(lang, key);
  const koOnly = t("page.koOnly");
  // 다음 글 세 개를 이어서 보여준다. 끝에 닿으면 처음으로 돌아간다.
  const index = GUIDES.indexOf(guide);
  const others = [1, 2, 3].map((n) => GUIDES[(index + n) % GUIDES.length]).filter((g) => g !== guide);

  return (
    <BoardShell back={{ href: "/guide", label: t("page.allGuides") }}>
      <article lang="ko">
        <p className="mt-4 text-4xl" aria-hidden="true">
          {guide.emoji}
        </p>
        <h2 className="mt-2 font-display text-3xl leading-tight break-keep">{guide.title}</h2>
        <p className="mt-2 text-xs text-chalk/55">
          <time dateTime={guide.date}>{guide.date}</time>
          {guide.updated && guide.updated !== guide.date && (
            <>
              {" "}
              (수정 <time dateTime={guide.updated}>{guide.updated}</time>)
            </>
          )}{" "}
          · {OWNER}
        </p>
        {koOnly && (
          <p lang={lang} className="mt-2 text-xs text-chalk/55">
            {koOnly}
          </p>
        )}
        <Prose blocks={guide.body} />
      </article>

      <Link
        href="/"
        className="stool-button mt-8 block rounded-2xl bg-stool px-6 pt-3 pb-4 text-center font-display text-xl text-white hover:brightness-110"
      >
        {t("page.tryRoulette")}
      </Link>

      <nav aria-label={t("page.otherGuides")} className="mt-8">
        <h3 className="font-display text-lg">{t("page.otherGuides")}</h3>
        <ul lang="ko" className="mt-2 grid gap-2">
          {others.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/guide/${g.slug}`}
                className="block rounded-xl bg-black/20 px-4 py-3 text-sm font-semibold break-keep transition hover:bg-black/35"
              >
                {g.emoji} {g.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </BoardShell>
  );
}
