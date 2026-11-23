import Link from "next/link";
import { GUIDES } from "../guides";
import { translate, type MessageKey } from "../i18n";
import { getLang } from "../_lib/lang";

const SHOWN_GUIDES = 6;

/** 로그인 전 첫 화면 아래의 사이트 소개와 읽을거리. 로그인하지 않은 방문자와 검색엔진이 보는 내용이다. */
export async function HomeExplore() {
  const lang = await getLang();
  const t = (key: MessageKey) => translate(lang, key);
  const pill = "rounded-full bg-black/25 px-4 py-2 font-semibold transition hover:bg-black/40";

  return (
    <section className="relative z-10 mx-4 mt-6 w-[calc(100%-2rem)] max-w-xl rounded-[28px] border-[6px] border-[#0f2a20] bg-board p-5 text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] sm:p-8">
      <h2 className="font-display text-2xl">{t("home.exploreTitle")}</h2>
      <p className="mt-2 text-sm leading-6 text-chalk/80 break-keep">{t("home.about")}</p>

      <nav className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link href="/guide" className={pill}>
          {t("page.guide")}
        </Link>
        <Link href="/menus" className={pill}>
          {t("page.menus")}
        </Link>
        <Link href="/regions" className={pill}>
          {t("page.regions")}
        </Link>
      </nav>

      <ul lang="ko" className="mt-5 grid gap-2">
        {GUIDES.slice(0, SHOWN_GUIDES).map((g) => (
          <li key={g.slug}>
            <Link href={`/guide/${g.slug}`} className="block rounded-xl bg-black/20 px-4 py-3 transition hover:bg-black/35">
              <span className="font-semibold break-keep">
                {g.emoji} {g.title}
              </span>
              <span className="mt-0.5 block text-xs leading-5 text-chalk/65 break-keep">{g.description}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/guide" className="mt-3 inline-block text-sm font-semibold text-bulb underline-offset-4 hover:underline">
        {t("page.readMore")}
      </Link>
    </section>
  );
}
