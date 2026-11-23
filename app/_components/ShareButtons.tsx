"use client";

import { useState } from "react";
import { useLang } from "./LangProvider";

type Props = {
  /** /share 주소에 붙일 값. 지역 음식이면 r(지역)·f(음식), 일반 메뉴면 m(메뉴), 오늘의 도파민이면 d=1 */
  query: Record<string, string>;
  emoji: string;
  /** 지금 언어로 된 음식 이름 */
  label: string;
  /** 한국어 음식 이름. 외국어 화면이면 카드에 함께 쓴다. */
  koName: string;
  /** 지역 이름처럼 음식 아래에 쓸 한 줄 */
  sub?: string;
  daily?: boolean;
  /** 어두운 카드 위면 dark, 밝은 쪽지 위면 light */
  tone?: "dark" | "light";
};

const W = 1080;
const H = 1350;
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

/** 글자가 maxWidth 안에 들어갈 때까지 크기를 줄여서 가운데에 쓴다. */
function fitText(ctx: CanvasRenderingContext2D, text: string, y: number, size: number, family: string, maxWidth = W - 120) {
  let s = size;
  ctx.font = `${s}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && s > 24) {
    s -= 4;
    ctx.font = `${s}px ${family}`;
  }
  ctx.fillText(text, W / 2, y);
}

/** 결과를 친구에게 보내는 버튼 두 개. 링크 공유와 결과 카드 이미지 저장. */
export function ShareButtons({ query, emoji, label, koName, sub, daily = false, tone = "dark" }: Props) {
  const { lang, t } = useLang();
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // PC 에서 여는 공유 창
  const [panelOpen, setPanelOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = () => `${window.location.origin}/share?${new URLSearchParams(query).toString()}`;
  const shareText = t("share.text", { food: label });
  const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

  async function copyLink() {
    const url = shareUrl();
    const text = `${shareText} ${url}`;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // 클립보드 권한이 막힌 브라우저는 예전 방식으로 복사한다.
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
    }
    setCopied(ok);
    // 그래도 안 되면 주소를 보여 줘서 직접 복사하게 한다.
    setNote(ok ? t("share.copied") : url);
  }

  async function shareLink() {
    // 휴대폰은 운영체제 공유 창(카카오톡·인스타그램 등)을 쓰고, PC 는 사이트 공유 창을 연다.
    if (isTouch() && navigator.share) {
      try {
        await navigator.share({ title: t("site.name"), text: shareText, url: shareUrl() });
        return;
      } catch (e) {
        // 사용자가 공유 창을 닫은 것은 실패가 아니다.
        if ((e as DOMException)?.name === "AbortError") return;
      }
      await copyLink();
      return;
    }
    setCopied(false);
    setNote(null);
    setPanelOpen(true);
  }

  /** SNS 공유 주소. 앱 키가 필요 없는 공개 공유 주소만 쓴다. */
  function snsLinks() {
    const url = encodeURIComponent(shareUrl());
    const text = encodeURIComponent(shareText);
    return [
      { name: "Naver", color: "#03c75a", href: `https://share.naver.com/web/shareView?url=${url}&title=${text}` },
      { name: "Facebook", color: "#1877f2", href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
      { name: "X", color: "#000000", href: `https://twitter.com/intent/tweet?text=${text}&url=${url}` },
      { name: "LINE", color: "#06c755", href: `https://social-plugins.line.me/lineit/share?url=${url}&text=${text}` },
    ];
  }

  async function drawCard(): Promise<Blob | null> {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // 사이트 간판 글꼴을 그대로 쓴다. next/font 가 붙인 실제 글꼴 이름을 화면에서 읽어 온다.
    const sample = document.querySelector(".font-display");
    const display = sample ? getComputedStyle(sample).fontFamily : "sans-serif";
    try {
      await document.fonts.load(`96px ${display}`, `${label}${koName}${t("site.name")}`);
    } catch {
      // 글꼴을 못 불러와도 기본 글꼴로 그린다.
    }

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#3b0a0a");
    bg.addColorStop(0.55, "#0b0b0f");
    bg.addColorStop(1, "#000000");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#e2571f";
    ctx.fillRect(0, 0, W, 170);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f3eedf";
    fitText(ctx, t("site.name"), 92, 76, display);

    let y = 290;
    if (daily) {
      ctx.fillStyle = "#ffc857";
      fitText(ctx, t("daily.badge"), y, 46, display);
      y += 80;
    }
    ctx.fillStyle = "#f87171";
    fitText(ctx, t("share.cardTop"), y, 54, display);

    ctx.font = `260px ${EMOJI_FONT}`;
    ctx.fillText(emoji, W / 2, y + 290);

    ctx.fillStyle = "#ffffff";
    fitText(ctx, label, y + 540, 104, display);
    let next = y + 640;
    if (lang !== "ko" && koName !== label) {
      ctx.fillStyle = "#fecaca";
      fitText(ctx, koName, next, 60, display);
      next += 90;
    }
    if (sub) {
      ctx.fillStyle = "#ef4444";
      fitText(ctx, `📍 ${sub}`, next, 60, display);
    }

    ctx.fillStyle = "#a1a1aa";
    fitText(ctx, `🎡 ${window.location.host}`, H - 80, 44, display);

    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  async function saveImage() {
    if (busy) return;
    setBusy(true);
    setNote(null);
    try {
      const blob = await drawCard();
      if (!blob) return;
      const file = new File([blob], "dinner-roulette.png", { type: "image/png" });
      // 휴대폰이면 공유 창(카카오톡·인스타그램 등)으로 바로 보내고, PC 면 파일로 내려받는다.
      // PC 크롬도 파일 공유를 지원한다고 답하지만 운영체제 공유 창이 떠서 "저장"과 맞지 않는다.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (touch && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: `${shareText} ${shareUrl()}` });
          return;
        } catch (e) {
          if ((e as DOMException)?.name === "AbortError") return;
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "dinner-roulette.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setBusy(false);
    }
  }

  const button =
    tone === "dark"
      ? "flex-1 rounded-full border border-white/20 px-3 py-2.5 text-sm font-bold text-zinc-100 transition hover:bg-white/10 disabled:opacity-50"
      : "flex-1 rounded-full border border-night/20 px-3 py-2.5 text-sm font-bold text-night transition hover:bg-night/5 disabled:opacity-50";

  return (
    <div className="mt-4">
      <div className="flex gap-2">
        <button type="button" onClick={shareLink} className={button}>
          {t("share.button")}
        </button>
        <button type="button" onClick={saveImage} disabled={busy} className={button}>
          {t("share.image")}
        </button>
      </div>
      {note && !panelOpen && (
        <p role="status" className={`mt-2 text-xs break-all ${tone === "dark" ? "text-zinc-400" : "text-night/60"}`}>
          {note}
        </p>
      )}

      {panelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-title"
          onClick={() => setPanelOpen(false)}
        >
          <div
            className="menu-pop w-full max-w-sm rounded-3xl bg-white p-6 text-center text-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-4xl">{emoji}</p>
            <h2 id="share-title" className="mt-2 text-lg font-bold">
              {t("share.panelTitle")}
            </h2>
            <p className="mt-1 text-sm text-zinc-500 break-keep">{label}</p>

            <button
              type="button"
              onClick={copyLink}
              className={`mt-5 w-full rounded-2xl px-4 py-3.5 font-bold text-white transition ${
                copied ? "bg-emerald-600" : "bg-zinc-900 hover:bg-zinc-700"
              }`}
            >
              {copied ? t("share.copiedShort") : t("share.copyLink")}
            </button>
            {note && !copied ? (
              <input
                readOnly
                value={note}
                onFocus={(e) => e.currentTarget.select()}
                aria-label={t("share.copyLink")}
                className="mt-2 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-xs text-zinc-700"
              />
            ) : (
              <p className="mt-2 text-xs text-zinc-500 break-keep">{t("share.kakaoHint")}</p>
            )}

            <div className="mt-4 grid grid-cols-4 gap-2">
              {snsLinks().map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100"
                >
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-black text-white"
                    style={{ background: s.color }}
                    aria-hidden="true"
                  >
                    {s.name === "Naver" ? "N" : s.name === "Facebook" ? "f" : s.name === "LINE" ? "L" : "X"}
                  </span>
                  {s.name}
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={saveImage}
              disabled={busy}
              className="mt-4 w-full rounded-2xl border border-zinc-300 px-4 py-3 text-sm font-bold transition hover:bg-zinc-50 disabled:opacity-50"
            >
              {t("share.image")}
            </button>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="mt-3 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-800"
            >
              {t("share.close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
