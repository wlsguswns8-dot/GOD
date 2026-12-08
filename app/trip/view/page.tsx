import type { Metadata } from "next";
import Link from "next/link";
import { translate } from "../../i18n";
import { getLang } from "../../_lib/lang";
import { mapSearchUrl, priceText } from "../../format";
import { BoardShell } from "../../board/BoardShell";
import {
  PARTIES,
  addDays,
  clock,
  dateLabel,
  decodePlan,
  describeSlot,
  encodePlan,
  findRegion,
  nightsLabel,
  planCost,
  slotTimes,
} from "../../trip";
import { KIND_LABEL, tx } from "../../trip-text";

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

  const times = slotTimes(plan.slots);
  const region = findRegion(plan.region);

  return (
    <BoardShell back={back}>
      <p className="mt-3 text-sm text-chalk/60">{tx(lang, "sharedTitle")}</p>
      <h2 className="font-display text-3xl">
        📍 {region?.name[lang]} · {nightsLabel(plan.nights, lang)}
      </h2>
      <p className="mt-1 text-sm text-chalk/70">
        {dateLabel(plan.start, lang)} → {dateLabel(addDays(plan.start, plan.nights), lang)} ·{" "}
        {PARTIES.find((p) => p.id === plan.party)?.label[lang]}
      </p>

      {Array.from({ length: plan.nights + 1 }, (_, day) => {
        const daySlots = plan.slots.filter((s) => s.day === day);
        const ordered = [...daySlots.filter((s) => s.kind !== "stay"), ...daySlots.filter((s) => s.kind === "stay")];
        return (
          <section key={day} className="mt-5 rounded-2xl bg-black/20 p-4">
            <h3 className="font-display text-xl">
              {tx(lang, "day", { n: day + 1 })}{" "}
              <span className="text-base text-chalk/60">{dateLabel(addDays(plan.start, day), lang)}</span>
            </h3>
            <ol className="mt-2 grid gap-2">
              {ordered.map((slot) => {
                const info = describeSlot(plan, slot, lang);
                if (!info) return null;
                return (
                  <li key={slot.id} className="flex items-center gap-3 rounded-xl bg-black/20 px-3 py-2.5">
                    <span className="w-12 shrink-0 font-mono text-sm text-bulb">{clock(times.get(slot.id) ?? 0)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-chalk/70">
                        {KIND_LABEL[slot.kind][lang]}
                      </span>
                      <a
                        href={mapSearchUrl(info.mapQuery, lang)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold break-keep underline-offset-4 hover:underline"
                      >
                        {info.emoji} {info.title}
                      </a>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      <p className="mt-5 font-semibold">
        {tx(lang, "cost")}: <span className="font-display text-2xl text-bulb">{priceText(planCost(plan), lang)}</span>
      </p>
      <p className="text-xs text-chalk/55">{tx(lang, "costNote")}</p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/trip?p=${encodePlan(plan)}`}
          className="stool-button rounded-2xl bg-stool px-6 pt-3 pb-4 font-display text-xl text-white transition hover:brightness-110"
        >
          {tx(lang, "useThis")}
        </Link>
        <Link href="/trip" className="rounded-2xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/15">
          {tx(lang, "makeMine")}
        </Link>
      </div>
      <p className="mt-6 text-center text-xs text-chalk/40">{translate(lang, "site.name")}</p>
    </BoardShell>
  );
}
