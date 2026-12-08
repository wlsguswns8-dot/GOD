import type { Lang } from "../i18n";
import { priceText } from "../format";
import { costBreakdown, findRegion, type Plan } from "../trip";
import { tx } from "../trip-text";

/**
 * 일정표 맨 위의 "한눈에 보는 여행 경비". 숙박·식비·즐길 거리·교통비와 일행 합계, 어른 1인 몫.
 * 훅이 없어서 서버 화면(공유·게시판)과 브라우저 화면(여행 룰렛) 모두에서 쓴다.
 */
export function CostSummary({ plan, lang }: { plan: Plan; lang: Lang }) {
  const c = costBreakdown(plan);
  const from = plan.from ? findRegion(plan.from)?.short[lang] ?? plan.from : null;
  const t = (key: Parameters<typeof tx>[1], vars?: Record<string, string | number>) => tx(lang, key, vars);
  const money = (n: number) => priceText(n, lang);

  const rows: { icon: string; label: string; total: number; per: number | null; sub?: string }[] = [
    { icon: "🛏️", label: t("sumStay"), total: c.stayTotal, per: c.stay },
    { icon: "🍽️", label: t("sumFood"), total: c.foodTotal, per: c.food },
    { icon: "🎡", label: t("sumFun"), total: c.funTotal, per: c.fun },
  ];
  if (c.transport) {
    const how = c.transport.flight
      ? `✈️ ${t("moveFlight")}${plan.move === "car" ? ` + ${t("rentalCar")}` : ""}`
      : t(plan.move === "car" ? "moveCar" : "moveTransit");
    rows.push({
      icon: c.transport.flight ? "✈️" : plan.move === "car" ? "🚗" : "🚆",
      label: t("sumMove"),
      total: c.transport.total,
      per: c.transport.perAdult,
      sub: c.transport.flight
        ? t("sumMoveFly", { from: from ?? "", how })
        : c.transport.km > 0
          ? t("sumMoveFrom", { from: from ?? "", how, km: c.transport.km })
          : t("sumMoveLocal", { how }),
    });
  }

  return (
    <section className="mt-4 rounded-2xl border-2 border-dashed border-bulb/50 px-4 py-3 text-left">
      <h3 className="font-display text-lg">{t("sumTitle")}</h3>
      <ul className="mt-2 grid gap-1.5 text-sm">
        {rows.map((r) => (
          <li key={r.label} className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span>
              {r.icon} {r.label}
              {r.sub && <span className="block pl-6 text-xs text-chalk/55">{r.sub}</span>}
            </span>
            <span className="text-right">
              <b>{money(r.total)}</b>
              {r.per !== null && c.people > 1 && (
                <span className="ml-1 text-xs text-chalk/55">({t("sumPer")} {money(r.per)})</span>
              )}
            </span>
          </li>
        ))}
        {!c.transport && <li className="text-xs text-chalk/55">🚗 {t("sumNoFrom")}</li>}
      </ul>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-chalk/15 pt-2">
        <span className="font-semibold">{t("sumTotal", { n: c.people })}</span>
        <span className="font-display text-2xl text-bulb">{money(c.total)}</span>
      </div>
      {c.people > 1 && (
        <p className="text-right text-sm text-chalk/75">
          {t("sumPer")} {money(c.perAdult)}
        </p>
      )}
      {plan.kids && <p className="mt-1 text-xs text-chalk/55">{t("kidCostNote")}</p>}
      <p className="mt-1 text-xs leading-5 break-keep text-chalk/55">
        {t("costNote")}
        {c.transport && ` ${t("moveNote")}`}
        {" "}
        <a href="/trip/cost" className="underline underline-offset-2 hover:text-chalk">
          {t("costHow")}
        </a>
      </p>
    </section>
  );
}
