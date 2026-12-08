import type { Metadata } from "next";
import Link from "next/link";
import { translate } from "../../i18n";
import { getLang } from "../../_lib/lang";
import { BoardShell } from "../../board/BoardShell";
import { costBreakdown, decodePlan, findRegion, nightsLabel } from "../../trip";
import { peopleText, tx } from "../../trip-text";
import { priceText } from "../../format";
import { PlanView } from "../PlanView";

// 공유받은 일정은 주소마다 내용이 달라서 검색에는 올리지 않는다.
// 카카오톡 미리보기에는 "부산 1박 2일 · 2명 56만 원"처럼 일정 내용과 그림이 나온다.
export async function generateMetadata({ searchParams }: PageProps<"/trip/view">): Promise<Metadata> {
  const params = await searchParams;
  const code = typeof params.p === "string" ? params.p : "";
  const plan = code ? decodePlan(code) : null;
  const site = translate("ko", "site.name");
  if (!plan) return { title: "공유된 여행 일정", robots: { index: false, follow: true } };
  const region = findRegion(plan.region);
  const cost = costBreakdown(plan);
  const title = `🗺️ ${region?.name.ko ?? plan.region} ${nightsLabel(plan.nights, "ko")} 여행 일정 | ${site}`;
  const description = `${plan.fate ? "🔥 운명 모드로 뽑은 여행! " : ""}${peopleText(plan, "ko")} · 예상 경비 ${priceText(cost.total, "ko")}. 친구가 짠 여행 일정이에요. 칸마다 👍👎로 의견을 남겨 주세요!`;
  const image = `/trip/img?p=${code}`;
  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** 링크로 받은 여행 일정을 보여준다. 고치려면 여행 룰렛 화면으로 넘어간다. */
export default async function TripViewPage({ searchParams }: PageProps<"/trip/view">) {
  const [lang, params] = await Promise.all([getLang(), searchParams]);
  const code = typeof params.p === "string" ? params.p : "";
  const plan = code ? decodePlan(code) : null;
  const back = { href: "/trip", label: `← ${tx(lang, "title")}` };

  if (!plan) {
    return (
      <BoardShell back={back}>
        <p className="mt-6 text-center">{tx(lang, "badLink")}</p>
        <p className="mt-4 text-center">
          <Link href="/trip" className="font-semibold text-bulb underline underline-offset-4">
            {tx(lang, "makeMine")} →
          </Link>
        </p>
      </BoardShell>
    );
  }

  return (
    <BoardShell back={back}>
      <p className="mt-3 text-sm text-chalk/60">{tx(lang, "sharedTitle")}</p>
      <PlanView plan={plan} lang={lang} />
      <p className="mt-6 text-center text-xs text-chalk/40">{translate(lang, "site.name")}</p>
    </BoardShell>
  );
}
