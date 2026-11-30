import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { LANG_COOKIE, detectLang, translate, type Lang, type MessageKey } from "../i18n";

/** 이번 요청의 언어. 고른 언어 쿠키가 먼저고, 없으면 브라우저 언어를 본다. */
export const getLang = cache(async (): Promise<Lang> => {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return detectLang(cookieStore.get(LANG_COOKIE)?.value, headerStore.get("accept-language"));
});

/** 서버 액션이 돌려줄 안내 문구를 지금 언어로 만든다. */
export async function serverT(key: MessageKey, vars?: Record<string, string | number>) {
  return translate(await getLang(), key, vars);
}
