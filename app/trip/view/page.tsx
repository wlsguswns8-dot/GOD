import type { Metadata } from "next";
import Link from "next/link";
import { translate } from "../../i18n";
import { getLang } from "../../_lib/lang";
import { BoardShell } from "../../board/BoardShell";
import { decodePlan } from "../../trip";
import { tx } from "../../trip-text";
import { PlanView } from "../PlanView";

// 공유받은 일정은 주소마다 내용이 달라서 검색에는 올리지 않는다.
export const metadata: Metadata = {
  title: "공유된 여행 일정",
  robots: { index: false, follow: true },
};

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
