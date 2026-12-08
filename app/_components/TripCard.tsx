"use client";

import Link from "next/link";
import { tx } from "../trip-text";
import { TripPlanner } from "../trip/TripPlanner";
import { useLang } from "./LangProvider";

/** 첫 화면의 여행 룰렛 판. 룰렛까지 여기서 돌리고, 일정표는 /trip 화면에서 이어서 고친다. */
export function TripCard({ today }: { today: string }) {
  const { lang } = useLang();
  return (
    <section className="min-w-0 rounded-[28px] border-[6px] border-[#0f2a20] bg-board p-5 text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] sm:p-6">
      <h2 className="text-center font-display text-2xl">{tx(lang, "title")}</h2>
      <p className="mt-1 text-center text-sm break-keep text-chalk/75">{tx(lang, "homeLead")}</p>
      <TripPlanner compact today={today} loggedIn={false} initialTrips={[]} />
      <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
        <Link href="/trip/board" className="font-semibold text-bulb underline underline-offset-4">
          🗺️ {tx(lang, "boardLink")}
        </Link>
        <Link href="/trip" className="text-chalk/60 underline underline-offset-4 hover:text-chalk">
          {tx(lang, "openFull")} →
        </Link>
      </div>
    </section>
  );
}
