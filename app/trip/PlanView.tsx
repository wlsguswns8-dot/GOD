import Link from "next/link";
import type { Lang } from "../i18n";
import { mapSearchUrl, priceText } from "../format";
import {
  addDays,
  clock,
  dateLabel,
  describeSlot,
  encodePlan,
  findRegion,
  groupTotal,
  nightsLabel,
  planCost,
  slotTimes,
  type Plan,
} from "../trip";
import { KIND_LABEL, peopleText, tx } from "../trip-text";
import { SlotVote, TripVotes } from "./TripVotes";
import { PlanMap } from "./PlanMap";

/** 읽기 전용 일정표. 공유 링크 화면과 여행 룰렛 게시판 글에서 함께 쓴다. */
export function PlanView({ plan, lang, heading = "h2" }: { plan: Plan; lang: Lang; heading?: "h2" | "h3" }) {
  const times = slotTimes(plan.slots);
  const region = findRegion(plan.region);
  const perPerson = planCost(plan);
  const group = groupTotal(plan, perPerson);
  const Title = heading;
  const code = encodePlan(plan);

  return (
    <>
      <Title className="font-display text-3xl break-keep">
        📍 {region?.name[lang]} · {nightsLabel(plan.nights, lang)}
      </Title>
      <p className="mt-1 text-sm text-chalk/70">
        {dateLabel(plan.start, lang)} → {dateLabel(addDays(plan.start, plan.nights), lang)} · {peopleText(plan, lang)}
      </p>

      <TripVotes code={code}>
      {Array.from({ length: plan.nights + 1 }, (_, day) => {
        const daySlots = plan.slots.filter((s) => s.day === day);
        const ordered = [...daySlots.filter((s) => s.kind !== "stay"), ...daySlots.filter((s) => s.kind === "stay")];
        return (
          <section key={day} className="mt-5 rounded-2xl bg-black/20 p-3 sm:p-4">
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
                    <SlotVote slot={plan.slots.indexOf(slot)} />
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      </TripVotes>
      <PlanMap code={code} />

      <p className="mt-5 font-semibold">
        {tx(lang, "cost")}: <span className="font-display text-2xl text-bulb">{priceText(perPerson, lang)}</span>
      </p>
      {group.people > 1 && (plan.kids || plan.party === "two" || plan.party === "small") && (
        <p className="text-sm text-chalk/75">{tx(lang, "costTotal", { n: group.people, sum: priceText(group.total, lang) })}</p>
      )}
      <p className="text-xs text-chalk/55">{tx(lang, "costNote")}</p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/trip?p=${code}`}
          className="stool-button rounded-2xl bg-stool px-6 pt-3 pb-4 font-display text-xl text-white transition hover:brightness-110"
        >
          {tx(lang, "useThis")}
        </Link>
        <Link href="/trip" className="rounded-2xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/15">
          {tx(lang, "makeMine")}
        </Link>
      </div>
    </>
  );
}
