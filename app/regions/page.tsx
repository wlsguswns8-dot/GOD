import type { Metadata } from "next";
import Link from "next/link";
import { REGIONS } from "../regions";
import { translate, type MessageKey } from "../i18n";
import { mapSearchUrl } from "../format";
import { getLang } from "../_lib/lang";
import { BoardShell } from "../board/BoardShell";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: `${translate(lang, "page.regions").replace(/^\S+\s/, "")} | ${translate(lang, "site.name")}`,
    description: translate("ko", "page.regionsDesc", { n: REGIONS.length }),
    alternates: { canonical: "/regions" },
  };
}

export default async function RegionsPage() {
  const lang = await getLang();
  const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars);

  return (
    <BoardShell back={{ href: "/", label: `← ${t("nav.home")}` }}>
      <h2 className="mt-3 font-display text-3xl">{t("page.regions")}</h2>
      <p className="mt-1 font-hand text-2xl leading-tight break-keep text-bulb">
        {t("page.regionsDesc", { n: REGIONS.length })}
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {REGIONS.map((r) => (
          <li key={r.id} className="rounded-2xl bg-black/20 p-4 text-left">
            <h3 className="font-display text-xl">📍 {r.name[lang]}</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {r.foods.map((f) => (
                <li key={f.name.ko}>
                  <a
                    href={mapSearchUrl(`${r.id} ${f.name.ko}`, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-keep underline-offset-4 hover:underline"
                  >
                    {f.emoji} {f.name[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <Link
        href="/guide/regional-food-tour"
        className="mt-6 block rounded-2xl border-2 border-dashed border-bulb/60 px-4 py-3 text-center text-sm font-semibold text-bulb transition hover:border-bulb"
      >
        🗺️ 지역별 대표 음식으로 떠나는 전국 맛 여행 →
      </Link>
    </BoardShell>
  );
}
