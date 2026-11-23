import type { Metadata } from "next";
import Link from "next/link";
import { translate, type MessageKey } from "../i18n";
import { getLang } from "../_lib/lang";
import { BoardShell } from "../board/BoardShell";
import { resolveShared, shareQuery } from "./resolve";

export async function generateMetadata({ searchParams }: PageProps<"/share">): Promise<Metadata> {
  const params = await searchParams;
  const pick = resolveShared(params);
  const site = translate("ko", "site.name");
  if (!pick) return { title: site, robots: { index: false } };
  const title = `${pick.emoji} ${pick.region ? `${pick.region.ko} ` : ""}${pick.label.ko} 나옴! | ${site}`;
  const description = "친구가 룰렛에서 뽑은 오늘의 메뉴예요. 너도 돌려봐!";
  const image = `/share/og?${shareQuery(params)}`;
  return {
    title,
    description,
    // 공유용 페이지라 검색 결과에는 내보내지 않는다.
    robots: { index: false, follow: true },
    openGraph: { title, description, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** 친구가 보낸 룰렛 결과 링크를 열면 나오는 화면 */
export default async function SharePage({ searchParams }: PageProps<"/share">) {
  const lang = await getLang();
  const t = (key: MessageKey) => translate(lang, key);
  const pick = resolveShared(await searchParams);

  return (
    <BoardShell back={{ href: "/", label: `← ${t("nav.home")}` }}>
      <div className="mt-4 rounded-3xl border border-red-600/50 bg-zinc-950 px-4 py-8 text-center text-zinc-100 shadow-[0_0_60px_rgba(220,38,38,0.3)]">
        <p className="text-sm font-bold text-red-300">{t("share.friendPick")}</p>
        {pick ? (
          <>
            {pick.daily && (
              <p className="mt-3 inline-block rounded-full bg-bulb px-3 py-1 text-xs font-bold text-night">
                {t("daily.badge")}
              </p>
            )}
            <p className="mt-4 text-7xl">{pick.emoji}</p>
            <p className="mt-3 text-4xl font-black break-keep">{pick.label[lang]}</p>
            {lang !== "ko" && (
              <p lang="ko" className="mt-2 text-xl font-bold text-red-200">
                {pick.label.ko}
              </p>
            )}
            {pick.region && <p className="mt-3 text-2xl font-black text-red-500">📍 {pick.region[lang]}</p>}
          </>
        ) : (
          <p className="mt-6 text-6xl">🎡</p>
        )}
        <Link
          href="/"
          className="dopamine-glow mt-8 block rounded-full bg-red-600 px-6 py-4 text-xl font-black text-white transition hover:bg-red-500"
        >
          {t("share.tryMine")}
        </Link>
      </div>
    </BoardShell>
  );
}
