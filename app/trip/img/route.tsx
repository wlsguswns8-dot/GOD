import { ImageResponse } from "next/og";
import { LANGS, translate, type Lang } from "../../i18n";
import { priceText } from "../../format";
import {
  addDays,
  clock,
  costBreakdown,
  dateLabel,
  decodePlan,
  describeSlot,
  findRegion,
  nightsLabel,
  slotTimes,
  type Plan,
} from "../../trip";
import { peopleText, tx } from "../../trip-text";

/**
 * 여행 일정 그림. ?p=일정 문자열
 * - s=og (기본): 카카오톡·메신저 링크 미리보기용 가로 그림 1200×630
 * - s=card: 인스타 스토리·단톡방에 올리는 세로 일정표. 칸 수만큼 길어진다.
 * 한글 글꼴은 그림에 들어가는 글자만 구글 폰트에서 받아 온다. 못 받아 오면 글꼴 없이 그린다.
 */
async function loadFont(family: string, text: string) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

type Row = { stay: boolean; time: string; emoji: string; title: string; place: string | null };
type Day = { label: string; rows: Row[] };

function daysOf(plan: Plan, lang: Lang): Day[] {
  const times = slotTimes(plan.slots);
  return Array.from({ length: plan.nights + 1 }, (_, day) => {
    const list = plan.slots.filter((s) => s.day === day);
    const ordered = [...list.filter((s) => s.kind !== "stay"), ...list.filter((s) => s.kind === "stay")];
    const rows = ordered.flatMap((slot) => {
      const info = describeSlot(plan, slot, lang);
      if (!info) return [];
      return [{ stay: slot.kind === "stay", time: clock(times.get(slot.id) ?? 0), emoji: info.emoji, title: info.title, place: slot.place?.name ?? null }];
    });
    return { label: `${tx(lang, "day", { n: day + 1 })} · ${dateLabel(addDays(plan.start, day), lang)}`, rows };
  });
}

const BG = "#1b4434";
const BULB = "#ffc857";
const CHALK = "#f3eedf";
const TARP = "#e2571f";
const ORANGE = "#fb923c";

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const code = sp.get("p") ?? "";
  const card = sp.get("s") === "card";
  const lang: Lang = LANGS.some((x) => x.id === sp.get("l")) ? (sp.get("l") as Lang) : "ko";
  const plan = code.length <= 8000 ? decodePlan(code) : null;
  if (!plan) return new Response("bad plan", { status: 400 });

  const site = translate(lang, "site.name");
  const region = findRegion(plan.region);
  const title = `📍 ${region?.name[lang] ?? plan.region} · ${nightsLabel(plan.nights, lang)}`;
  const sub = `${dateLabel(plan.start, lang)} → ${dateLabel(addDays(plan.start, plan.nights), lang)} · ${peopleText(plan, lang)}`;
  const fate = plan.fate ? tx(lang, "fateBadge") : "";
  const cost = costBreakdown(plan);
  const total = `${tx(lang, "sumTotal", { n: cost.people })} ${priceText(cost.total, lang)}`;
  const per = cost.people > 1 ? `${tx(lang, "sumPer")} ${priceText(cost.perAdult, lang)}` : "";
  const days = daysOf(plan, lang);
  const cta = { ko: "너도 여행 룰렛 돌려봐!", en: "Spin your own trip!", ja: "あなたも旅ルーレットを回そう！", zh: "你也来转旅行轮盘吧！" }[lang];
  const domain = "carryaout.co.kr";

  const allText = [site, title, sub, fate, total, per, cta, domain, ...days.flatMap((d) => [d.label, ...d.rows.flatMap((r) => [r.time, r.title, r.place ?? ""])]), "📌·→"].join("");
  const [display, body] = await Promise.all([loadFont("Black+Han+Sans", allText), loadFont("Noto+Sans+KR:wght@700", allText)]);
  const fonts = [
    ...(display ? [{ name: "Display", data: display, weight: 400 as const, style: "normal" as const }] : []),
    ...(body ? [{ name: "Body", data: body, weight: 700 as const, style: "normal" as const }] : []),
  ];
  const displayFont = display ? "Display" : body ? "Body" : "sans-serif";
  const bodyFont = body ? "Body" : "sans-serif";
  const headers = { "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable" };

  if (!card) {
    // 미리보기: 제목, 날짜·인원, 첫날 앞쪽 칸 몇 개, 합계
    const preview = days.flatMap((d) => d.rows).filter((r) => !r.stay).slice(0, 4);
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: BG, color: CHALK, fontFamily: bodyFont, padding: "0 0 0 0" }}>
          <div style={{ height: 84, display: "flex", alignItems: "center", justifyContent: "center", background: TARP, fontSize: 44, fontFamily: displayFont }}>
            {`${site} · 🗺️`}
          </div>
          <div style={{ display: "flex", flexDirection: "column", padding: "34px 60px 0" }}>
            <div style={{ display: "flex", fontSize: 64, fontFamily: displayFont }}>{title}</div>
            <div style={{ display: "flex", fontSize: 28, opacity: 0.75, marginTop: 6 }}>{sub}</div>
            {fate && <div style={{ display: "flex", fontSize: 28, color: ORANGE, marginTop: 6 }}>{fate}</div>}
            <div style={{ display: "flex", flexDirection: "column", marginTop: 22 }}>
              {preview.map((r, i) => (
                <div key={i} style={{ display: "flex", fontSize: 32, marginTop: 6 }}>
                  <span style={{ color: BULB, width: 110 }}>{r.time}</span>
                  <span>
                    {`${r.emoji} ${r.title}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, bottom: 34, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 44, color: BULB, fontFamily: displayFont }}>{`💰 ${total}`}</span>
              {per && <span style={{ fontSize: 26, opacity: 0.75 }}>{per}</span>}
            </div>
            <span style={{ fontSize: 28, opacity: 0.7 }}>{cta}</span>
          </div>
        </div>
      ),
      { width: 1200, height: 630, fonts, headers },
    );
  }

  // 세로 일정표: 머리 + 날마다 제목과 칸 + 경비 + 꼬리
  const rowCount = days.reduce((n, d) => n + d.rows.length, 0);
  const height = Math.max(1350, 520 + days.length * 110 + rowCount * 74);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: BG, color: CHALK, fontFamily: bodyFont }}>
        <div style={{ height: 96, display: "flex", alignItems: "center", justifyContent: "center", background: TARP, fontSize: 48, fontFamily: displayFont }}>
          {`${site} · 🗺️`}
        </div>
        <div style={{ display: "flex", flexDirection: "column", padding: "40px 64px 0", flexGrow: 1 }}>
          <div style={{ display: "flex", fontSize: 72, fontFamily: displayFont }}>{title}</div>
          <div style={{ display: "flex", fontSize: 30, opacity: 0.75, marginTop: 8 }}>{sub}</div>
          {fate && <div style={{ display: "flex", fontSize: 32, color: ORANGE, marginTop: 10 }}>{fate}</div>}
          {days.map((d, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", marginTop: 34, background: "rgba(0,0,0,0.22)", borderRadius: 28, padding: "22px 28px" }}>
              <div style={{ display: "flex", fontSize: 38, fontFamily: displayFont, color: BULB }}>{d.label}</div>
              {d.rows.map((r, j) => (
                <div key={j} style={{ display: "flex", alignItems: "flex-start", marginTop: 14 }}>
                  <span style={{ display: "flex", width: 120, fontSize: 32, color: BULB }}>{r.time}</span>
                  <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                    <span style={{ display: "flex", fontSize: 34 }}>
                      {`${r.emoji} ${r.title}`}
                    </span>
                    {r.place && <span style={{ display: "flex", fontSize: 24, color: BULB, opacity: 0.85 }}>{`📌 ${r.place}`}</span>}
                  </div>
                </div>
              ))}
            </div>
          ))}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", marginTop: 36, borderTop: `3px dashed ${BULB}`, paddingTop: 20 }}>
            <span style={{ display: "flex", fontSize: 52, color: BULB, fontFamily: displayFont }}>{`💰 ${total}`}</span>
            {per && <span style={{ display: "flex", fontSize: 30, opacity: 0.8 }}>{per}</span>}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 64px 40px", fontSize: 30, opacity: 0.75 }}>
          <span>{cta}</span>
          <span>{domain}</span>
        </div>
      </div>
    ),
    { width: 1080, height, fonts, headers },
  );
}
