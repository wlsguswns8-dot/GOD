"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import { OWNER, OWNER_ADDRESS as ADDRESS, OWNER_EMAIL as EMAIL } from "../owner";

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
      <p className="mt-1 opacity-80">
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {OWNER}. All rights reserved.
      </p>
    </footer>
  );
}
