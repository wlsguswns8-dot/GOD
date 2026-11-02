"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { HTML_LANG, LANG_COOKIE, translate, type Lang, type MessageKey } from "../i18n";

type Ctx = { lang: Lang; setLang: (lang: Lang) => void };

const LangContext = createContext<Ctx>({ lang: "ko", setLang: () => {} });

/** 고른 언어를 화면 전체에 나눠 준다. 첫 언어는 서버가 쿠키·브라우저 언어로 정해서 넘긴다. */
export function LangProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState(initial);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    // 다음 방문과 서버 응답 문구도 같은 언어로 나오도록 쿠키에 1년 동안 남긴다.
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = HTML_LANG[next];
  }, []);

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang],
  );
  return { lang, setLang, t };
}
