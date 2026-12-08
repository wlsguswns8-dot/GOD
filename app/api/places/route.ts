import { inKorea, kakaoReady, searchPlaces, type PlaceCategory } from "../../_lib/kakao";

/**
 * 근처 가게 찾기. ?q=부산 돼지국밥 처럼 찾고, 내 위치(lat, lng)를 주면 그 근처를 가까운 순서로 찾는다.
 * 카카오 키를 브라우저에 드러내지 않으려고 서버가 대신 묻는다. 같은 검색은 CDN 에서 하루 동안 다시 쓴다.
 */
export async function GET(request: Request) {
  if (!kakaoReady()) return Response.json({ error: "off" }, { status: 503 });
  const sp = new URL(request.url).searchParams;
  const q = (sp.get("q") ?? "").trim();
  if (q.length < 2 || q.length > 60) return Response.json({ error: "bad" }, { status: 400 });

  const lat = Number(sp.get("lat"));
  const lng = Number(sp.get("lng"));
  const near = sp.has("lat") && inKorea(lat, lng) ? { lat: Math.round(lat * 1000) / 1000, lng: Math.round(lng * 1000) / 1000 } : undefined;
  const category: PlaceCategory | undefined = sp.get("c") === "cafe" ? "CE7" : sp.get("c") === "food" ? "FD6" : undefined;

  try {
    const places = await searchPlaces(q, {
      size: 6,
      near,
      radius: near ? 5000 : undefined,
      sort: near ? "distance" : "accuracy",
      category,
    });
    return Response.json(
      { places },
      // 내 위치로 찾은 결과는 사람마다 달라서 CDN 에 오래 두지 않는다.
      { headers: { "Cache-Control": near ? "private, max-age=600" : "public, max-age=3600, s-maxage=86400" } },
    );
  } catch (e) {
    console.error("근처 가게 찾기 실패", e);
    return Response.json({ error: "fail" }, { status: 502 });
  }
}
