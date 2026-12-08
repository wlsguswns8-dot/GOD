import type { Metadata } from "next";
import { Black_Han_Sans, Nanum_Pen_Script } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "./site";
import { HTML_LANG, translate } from "./i18n";
import { getLang } from "./_lib/lang";
import { LangProvider } from "./_components/LangProvider";

// 천막에 페인트로 쓴 간판 글씨와 메뉴판에 매직으로 쓴 손글씨. 한글 글자는 많아서 미리 불러오지 않는다.
const display = Black_Han_Sans({
  variable: "--font-black-han-sans",
  weight: "400",
  preload: false,
});

const hand = Nanum_Pen_Script({
  variable: "--font-nanum-pen",
  weight: "400",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    metadataBase: new URL(SITE_URL),
    title: translate(lang, "site.seoTitle"),
    description: translate(lang, "site.desc"),
    applicationName: SITE_NAME,
    keywords: ["랜덤 맛 여행", "메뉴 룰렛", "랜덤 메뉴 추천", "지역 맛집 룰렛", "여행 룰렛", "여행 일정 짜기", "오늘 뭐 먹지"],
    // 제목·설명은 페이지마다 다르므로 여기서는 사이트 이름만 알린다.
    openGraph: { type: "website", siteName: SITE_NAME },
    alternates: {
      canonical: "/",
      types: { "application/rss+xml": [{ url: "/rss.xml", title: SITE_NAME }] },
    },
    verification: {
      other: {
        // 네이버 서치어드바이저 사이트 소유 확인
        "naver-site-verification": "642dc6eee878467ca82fa76220f101c3ee14ab40",
        // 지금 떠 있는 배포가 어느 커밋인지 확인하는 용도. 배포 스킬이 푸쉬한 커밋과 비교한다.
        "deploy-commit": process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
      },
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();

  return (
    <html
      lang={HTML_LANG[lang]}
      className={`${display.variable} ${hand.variable} h-full antialiased`}
    >
      <head>
        {/* 구글 애드센스. next/script는 data-nscript 속성을 붙여 애드센스가 경고하므로 일반 script 태그를 쓴다. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8625951731765453"
          crossOrigin="anonymous"
        />
        {/* 구글 태그 관리자. 애드센스와 같은 이유로 일반 script 태그를 쓴다. */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WR48M9SK" />
        <script
          dangerouslySetInnerHTML={{
            __html: "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {/* 검색 결과에 사이트 이름을 '랜덤 맛 여행'으로 보여 달라고 구글에 알린다. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              alternateName: ["Random Food Trip", "랜덤맛여행"],
              url: `${SITE_URL}/`,
            }),
          }}
        />
        <LangProvider initial={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
