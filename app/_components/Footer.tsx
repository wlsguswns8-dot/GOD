import { SITE_NAME } from "../site";

const OWNER = "진현준";
const EMAIL = "wlsguswns7@naver.com";
const ADDRESS = "경기도 파주시 307";

/** 카드 아래 사이트 정보. dark는 굶는다·도파민처럼 어두운 화면일 때 켠다. */
export function Footer({ dark }: { dark: boolean }) {
  const link = `underline-offset-4 transition hover:underline ${dark ? "hover:text-zinc-100" : "hover:text-zinc-900"}`;

  return (
    <footer
      className={`relative z-10 mt-6 w-full max-w-xl rounded-3xl border px-5 py-5 text-center text-xs leading-5 transition-colors duration-500 ${
        dark
          ? "border-white/10 bg-white/5 text-zinc-400"
          : "border-white/70 bg-white/70 text-zinc-500 shadow-[0_12px_40px_rgba(60,40,20,0.15)] backdrop-blur-xl"
      }`}
    >
      <p className={`text-sm font-bold ${dark ? "text-zinc-200" : "text-zinc-800"}`}>🍽️ {SITE_NAME}</p>
      <p className="mt-1 break-keep">고민은 룰렛이 할게요. 당신은 맛있게 먹기만 하세요.</p>

      <address className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 not-italic">
        <span>만든 사람: {OWNER}</span>
        <span aria-hidden="true">·</span>
        <span>
          문의:{" "}
          <a href={`mailto:${EMAIL}`} className={link}>
            {EMAIL}
          </a>
        </span>
        <span aria-hidden="true">·</span>
        <span className="break-keep">주소: {ADDRESS}</span>
      </address>

      <nav aria-label="사이트 링크" className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <a href="/rss.xml" className={link}>
          📡 RSS 구독
        </a>
        <span aria-hidden="true">·</span>
        <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className={link}>
          음식 사진 Unsplash
        </a>
      </nav>

      <p className="mt-3 break-keep opacity-80">
        결제는 테스트용 모의 결제라 실제로 돈이 나가지 않아요. 가격은 1인 기준 예상 금액이에요.
      </p>
      <p className="mt-1 opacity-80">
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {OWNER}. All rights reserved.
      </p>
    </footer>
  );
}
