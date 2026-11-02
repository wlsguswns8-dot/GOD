"use client";

import { useLang } from "./LangProvider";

const OWNER = "진현준";
const EMAIL = "wlsguswns7@naver.com";
const ADDRESS = "경기도 파주시 307";

/** 카드 아래 사이트 정보. dark는 굶는다·도파민처럼 어두운 화면일 때 켠다. */
export function Footer({ dark }: { dark: boolean }) {
  const { t } = useLang();
  const link = `underline-offset-4 transition hover:underline ${dark ? "hover:text-zinc-100" : "hover:text-zinc-900"}`;

  return (
    <footer
      className={`relative z-10 mt-6 w-full max-w-xl rounded-3xl border px-5 py-5 text-center text-xs leading-5 transition-colors duration-500 ${
        dark
          ? "border-white/10 bg-white/5 text-zinc-400"
          : "border-white/70 bg-white/70 text-zinc-500 shadow-[0_12px_40px_rgba(60,40,20,0.15)] backdrop-blur-xl"
      }`}
    >
      <p className={`text-sm font-bold ${dark ? "text-zinc-200" : "text-zinc-800"}`}>🍽️ {t("site.name")}</p>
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

      <nav aria-label={t("foot.links")} className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <a href="/rss.xml" className={link}>
          {t("foot.rss")}
        </a>
        <span aria-hidden="true">·</span>
        <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className={link}>
          {t("foot.photos")}
        </a>
      </nav>

      <p className="mt-3 break-keep opacity-80">{t("foot.note")}</p>
      <p className="mt-1 opacity-80">
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {OWNER}. All rights reserved.
      </p>
    </footer>
  );
}
