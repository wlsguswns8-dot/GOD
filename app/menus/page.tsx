import type { Metadata } from "next";
import { CATEGORIES, CATEGORY_EMOJI, CATEGORY_LABEL, MENUS, SITUATIONS } from "../menus";
import { translate, type MessageKey } from "../i18n";
import { mapSearchUrl, priceText } from "../format";
import { getLang } from "../_lib/lang";
import { BoardShell } from "../board/BoardShell";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: `${translate(lang, "page.menus").replace(/^\S+\s/, "")} | ${translate(lang, "site.name")}`,
    description: translate("ko", "page.menusDesc", { n: MENUS.length }),
    alternates: { canonical: "/menus" },
  };
}

const SITUATION_BY_ID = new Map(SITUATIONS.map((s) => [s.id, s]));

export default async function MenusPage() {
  const lang = await getLang();
  const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars);

  return (
    <BoardShell back={{ href: "/", label: `← ${t("nav.home")}` }}>
      <h2 className="mt-3 font-display text-3xl">{t("page.menus")}</h2>
      <p className="mt-1 font-hand text-2xl leading-tight break-keep text-bulb">
        {t("page.menusDesc", { n: MENUS.length })}
      </p>

      <nav className="mt-5 flex flex-wrap gap-2 text-sm">
        {CATEGORIES.map((c) => (
          <a key={c} href={`#${encodeURIComponent(c)}`} className="rounded-full bg-black/25 px-3 py-1.5 hover:bg-black/40">
            {CATEGORY_EMOJI[c]} {CATEGORY_LABEL[c][lang]}
          </a>
        ))}
      </nav>

      {CATEGORIES.map((c) => {
        const menus = MENUS.filter((m) => m.category === c);
        return (
          <section key={c} id={c} className="mt-8 scroll-mt-4">
            <h3 className="font-display text-2xl">
              {CATEGORY_EMOJI[c]} {CATEGORY_LABEL[c][lang]}{" "}
              <span className="text-base text-chalk/55">({menus.length})</span>
            </h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {menus.map((m) => (
                <li key={m.name} className="rounded-xl bg-black/20 px-3 py-2.5 text-left">
                  <div className="flex items-baseline justify-between gap-2">
                    <a
                      href={mapSearchUrl(m.name, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold break-keep underline-offset-4 hover:underline"
                    >
                      {m.emoji} {m.label[lang]}
                    </a>
                    <span className="shrink-0 text-sm text-bulb">{priceText(m.price, lang)}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-chalk/60 break-keep">
                    <span className="sr-only">{t("page.situations")}: </span>
                    {m.situations.map((s) => SITUATION_BY_ID.get(s)?.label[lang] ?? s).join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </BoardShell>
  );
}
