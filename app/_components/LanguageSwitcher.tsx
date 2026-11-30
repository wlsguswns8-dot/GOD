"use client";

import { useState } from "react";
import { LANGS } from "../i18n";
import { useLang } from "./LangProvider";

/** 화면 오른쪽 위 언어 선택. dark 는 굶는다·도파민처럼 어두운 화면일 때 켠다. */
export function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);

  return (
    // 휴대폰에서는 사이트 제목과 겹치지 않게 지구본 아이콘만 작게 보이고, 넓은 화면에서 "Language" 글자를 붙인다.
    <div className="absolute right-3 top-3 z-30 sm:right-6 sm:top-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language · ${t("lang.label")}`}
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-sm font-semibold shadow-sm backdrop-blur-xl transition sm:px-3 ${
          dark
            ? "border-white/15 bg-zinc-900/70 text-zinc-100 hover:bg-zinc-800"
            : "border-white/70 bg-white/85 text-zinc-800 hover:bg-white"
        }`}
      >
        <span aria-hidden="true">🌐</span>
        {/* 어느 언어를 보고 있든 외국인도 알아보도록 버튼 이름은 영어로 고정한다. 지금 언어는 목록의 ✓ 로 보인다. */}
        <span className="hidden sm:inline">Language</span>
        <span aria-hidden="true" className="hidden text-xs opacity-60 sm:inline">
          ▾
        </span>
      </button>

      {open && (
        <>
          {/* 바깥을 누르면 닫히도록 화면 전체를 덮는 투명 막 */}
          <div className="fixed inset-0" onClick={() => setOpen(false)} aria-hidden="true" />
          <ul
            role="listbox"
            aria-label={t("lang.label")}
            className="menu-pop absolute right-0 mt-2 w-36 overflow-hidden rounded-2xl border border-black/5 bg-white py-1 text-sm text-zinc-800 shadow-xl"
          >
            {LANGS.map((l) => (
              <li key={l.id} role="option" aria-selected={l.id === lang}>
                <button
                  type="button"
                  onClick={() => {
                    setLang(l.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-zinc-100 ${
                    l.id === lang ? "font-bold" : ""
                  }`}
                >
                  {l.label}
                  {l.id === lang && <span aria-hidden="true">✓</span>}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
