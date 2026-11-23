import type { Metadata } from "next";
import type { GuideBlock } from "../guides";
import { translate, type MessageKey } from "../i18n";
import { getLang } from "../_lib/lang";
import { BoardShell } from "../board/BoardShell";
import { Prose } from "./Prose";

/** 소개·문의·약관처럼 한국어 본문 하나로 된 안내 페이지의 메타데이터 */
export async function infoMetadata(titleKey: MessageKey, path: string, description: string): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: `${translate(lang, titleKey)} | ${translate(lang, "site.name")}`,
    description,
    alternates: { canonical: path },
  };
}

/** 소개·문의·약관처럼 한국어 본문 하나로 된 안내 페이지 */
export async function InfoPage({
  titleKey,
  updated,
  blocks,
}: {
  titleKey: MessageKey;
  /** 마지막으로 고친 날짜 (YYYY-MM-DD). 약관처럼 날짜가 중요한 글에만 쓴다. */
  updated?: string;
  blocks: GuideBlock[];
}) {
  const lang = await getLang();
  const t = (key: MessageKey) => translate(lang, key);
  const koOnly = t("page.koOnly");

  return (
    <BoardShell back={{ href: "/", label: `← ${t("nav.home")}` }}>
      <article>
        <h2 className="mt-3 font-display text-3xl">{t(titleKey)}</h2>
        {updated && <p className="mt-1 text-xs text-chalk/55">최종 수정일: {updated}</p>}
        {koOnly && <p className="mt-2 text-xs text-chalk/55">{koOnly}</p>}
        <Prose blocks={blocks} />
      </article>
    </BoardShell>
  );
}
