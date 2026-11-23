"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import { OWNER, OWNER_ADDRESS as ADDRESS, OWNER_EMAIL as EMAIL } from "../owner";

/** 수업에서 서로 링크를 걸어 주는 사이트들 */
const FAMILY_SITES = [
  { name: "원클릭에이아이", url: "https://oneclickai.co.kr" },
  { name: "우리 강아지 행복하개", url: "https://www.1q2w3e4r5t.com" },
];

/** 메뉴판 아래 사이트 정보. 밤하늘 위에 조용히 놓인다. */
export function Footer() {
  const { t } = useLang();
  const link = "underline-offset-4 transition hover:text-chalk hover:underline";

  return (
    <footer className="relative z-10 mx-4 mt-8 w-[calc(100%-2rem)] max-w-xl px-1 text-center text-xs leading-5 text-chalk/55">
      <p className="font-display text-base text-chalk/85">{t("site.name")}</p>
      <p className="mt-1 break-keep">{t("foot.tagline")}</p>

      <address className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 not-italic">
        <span>{t("foot.maker", { name: OWNER })}</span>
        <span aria-hidden="true">·</span>
        <span>
          {t("foot.contact")}{" "}
          <a href={`mailto:${EMAIL}`} className={link}>
            {EMAIL}
          </a>
        </span>
        <span aria-hidden="true">·</span>
        <span className="break-keep">{t("foot.address", { addr: ADDRESS })}</span>
      </address>

      <nav aria-label={t("foot.links")} className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <Link href="/guide" className={link}>
          {t("page.guide")}
        </Link>
        <Link href="/menus" className={link}>
          {t("page.menus")}
        </Link>
        <Link href="/regions" className={link}>
          {t("page.regions")}
        </Link>
        <Link href="/board" className={link}>
          {t("foot.board")}
        </Link>
        <a href="/rss.xml" className={link}>
          {t("foot.rss")}
        </a>
      </nav>
      <nav aria-label={t("foot.links")} className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <Link href="/about" className={link}>
          {t("page.about")}
        </Link>
        <Link href="/contact" className={link}>
          {t("page.contact")}
        </Link>
        <Link href="/terms" className={link}>
          {t("page.terms")}
        </Link>
        <Link href="/privacy" className={`font-semibold ${link}`}>
          {t("page.privacy")}
        </Link>
      </nav>

      <p className="mt-3 break-keep opacity-80">{t("foot.note")}</p>
      <p className="mt-1 opacity-80">{t("foot.class")}</p>
      <p className="mt-1 opacity-80">
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {OWNER}. All rights reserved.
      </p>

      {/* 접혀 있어도 링크가 HTML 에 남도록 details 로 만든다. 열면 목록이 버튼 위로 펼쳐진다. */}
      <details className="group relative mx-auto mt-4 w-52 text-left">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-chalk/25 bg-black/25 px-4 py-2.5 text-[11px] font-bold tracking-[0.2em] text-chalk/85 transition hover:bg-black/40 [&::-webkit-details-marker]:hidden">
          FAMILY SITE
          <span aria-hidden="true" className="transition group-open:rotate-180">
            ▾
          </span>
        </summary>
        <ul className="absolute bottom-full left-0 mb-2 w-full overflow-hidden rounded-xl border border-chalk/20 bg-night text-sm shadow-[0_12px_30px_rgba(0,0,0,0.5)]">
          {FAMILY_SITES.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 px-4 py-3 text-chalk/85 transition hover:bg-white/10 hover:text-chalk"
              >
                <span className="break-keep">{s.name}</span>
                <span aria-hidden="true" className="text-chalk/45">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </details>
    </footer>
  );
}
