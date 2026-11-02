import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "./site";
import { HTML_LANG, translate } from "./i18n";
import { getLang } from "./_lib/lang";
import { LangProvider } from "./_components/LangProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    metadataBase: new URL(SITE_URL),
    title: translate(lang, "site.name"),
    description: translate(lang, "site.desc"),
    alternates: {
      canonical: "/",
      types: { "application/rss+xml": [{ url: "/rss.xml", title: SITE_NAME }] },
    },
    verification: {
      other: {
        // 네이버 서치어드바이저 사이트 소유 확인
        "naver-site-verification": "642dc6eee878467ca82fa76220f101c3ee14ab40",
      },
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();

  return (
    <html
      lang={HTML_LANG[lang]}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* 구글 애드센스. next/script는 data-nscript 속성을 붙여 애드센스가 경고하므로 일반 script 태그를 쓴다. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8625951731765453"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <LangProvider initial={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
