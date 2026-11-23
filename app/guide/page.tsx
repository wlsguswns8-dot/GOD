import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "../guides";
import { translate, type MessageKey } from "../i18n";
import { getLang } from "../_lib/lang";
import { BoardShell } from "../board/BoardShell";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: `${translate(lang, "page.guide").replace(/^\S+\s/, "")} | ${translate(lang, "site.name")}`,
    description: translate("ko", "page.guideDesc"),
    alternates: { canonical: "/guide" },
  };
}

export default async function GuideListPage() {
  const lang = await getLang();
  const t = (key: MessageKey) => translate(lang, key);

  return (
    <BoardShell back={{ href: "/", label: `← ${t("nav.home")}` }}>
      <h2 className="mt-3 font-display text-3xl">{t("page.guide")}</h2>
      <p className="mt-1 font-hand text-2xl leading-tight break-keep text-bulb">{t("page.guideDesc")}</p>

      <ul lang="ko" className="mt-6 grid gap-3 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link
              href={`/guide/${g.slug}`}
              className="flex h-full flex-col rounded-2xl bg-black/25 p-4 text-left transition hover:-translate-y-0.5 hover:bg-black/35"
            >
              <span className="text-3xl" aria-hidden="true">
                {g.emoji}
              </span>
              <span className="mt-2 font-display text-lg leading-snug break-keep">{g.title}</span>
              <span className="mt-1 flex-1 text-sm leading-6 text-chalk/70 break-keep">{g.description}</span>
              <span className="mt-3 text-sm font-semibold text-bulb">{t("page.readMore")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </BoardShell>
  );
}
