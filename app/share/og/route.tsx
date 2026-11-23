import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { translate } from "../../i18n";
import { resolveShared } from "../resolve";

/**
 * 공유 링크 미리보기 이미지 (카카오톡·메신저에 뜨는 그림).
 * 한글 글꼴은 그림에 들어가는 글자만 구글 폰트에서 받아 온다. 못 받아 오면 글꼴 없이 그린다.
 */
async function loadFont(text: string) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Black+Han+Sans&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const pick = resolveShared(params);
  const site = translate("ko", "site.name");
  const top = pick?.daily ? "📅 오늘의 도파민" : "오늘 내 운명의 음식";
  const name = pick?.label.ko ?? "랜덤 메뉴 룰렛";
  const region = pick?.region ? `📍 ${pick.region.ko}` : "";
  const font = await loadFont(`${site}${top}${name}${region}너도 돌려봐!`);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #3b0a0a 0%, #0b0b0f 60%, #000000 100%)",
          color: "#ffffff",
          fontFamily: font ? "BlackHanSans" : "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 96,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#e2571f",
            color: "#f3eedf",
            fontSize: 52,
          }}
        >
          {site}
        </div>
        <div style={{ display: "flex", marginTop: 70, fontSize: 40, color: pick?.daily ? "#ffc857" : "#f87171" }}>
          {top}
        </div>
        <div style={{ display: "flex", marginTop: 6, fontSize: 150 }}>{pick?.emoji ?? "🎡"}</div>
        <div style={{ display: "flex", marginTop: 4, fontSize: 84 }}>{name}</div>
        {region && <div style={{ display: "flex", marginTop: 8, fontSize: 48, color: "#ef4444" }}>{region}</div>}
        <div style={{ display: "flex", position: "absolute", bottom: 28, fontSize: 34, color: "#a1a1aa" }}>
          너도 돌려봐! 🎡
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: font ? [{ name: "BlackHanSans", data: font, weight: 400, style: "normal" }] : undefined,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable" },
    },
  );
}
