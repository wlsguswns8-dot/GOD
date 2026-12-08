import { decodePlan, describeSlot, kakaoPlaceId, pinnedUrl, type SlotKind } from "../../trip";
import { distanceKm, kakaoReady, searchPlaces, type Place, type PlaceCategory } from "../../_lib/kakao";

/** 이 칸이 첫 장소에서 이만큼(m) 안에 있는 곳만 고른다. 하루 동선이 시·도 끝에서 끝으로 튀지 않게 한다. */
const DAY_RADIUS_M = 20000;
/** 밥집·카페는 바로 앞 장소에서 이만큼(m) 안을 먼저 본다. */
const NEAR_RADIUS_M = 5000;

const CATEGORY: Partial<Record<SlotKind, PlaceCategory>> = { meal: "FD6", cafe: "CE7" };

type MapStop = { slot: number; place: Place | null; pinned?: boolean; options: Place[] };
/** 칸마다 찾는 가게 수. 첫 가게로 동선을 잇고 나머지는 고를 수 있는 후보로 준다. */
const OPTIONS = 6;
type MapLeg = { km: number; min: number; mode: "walk" | "car" } | null;

/**
 * 여행 일정 하루치의 칸마다 실제 장소를 하나씩 찾아 주고, 칸 사이 이동 거리와 시간을 어림잡는다.
 * ?p=일정 문자열&day=0. 이동 시간은 길 찾기가 아니라 직선거리로 어림잡은 값이다.
 */
export async function GET(request: Request) {
  if (!kakaoReady()) return Response.json({ error: "off" }, { status: 503 });
  const sp = new URL(request.url).searchParams;
  const code = sp.get("p") ?? "";
  const day = Number(sp.get("day"));
  const plan = code.length <= 8000 ? decodePlan(code) : null;
  if (!plan || !Number.isInteger(day) || day < 0 || day > plan.nights) return Response.json({ error: "bad" }, { status: 400 });

  // 화면의 일정표와 같은 순서: 그날 칸들, 숙소는 맨 끝
  const daySlots = plan.slots.filter((s) => s.day === day);
  const ordered = [...daySlots.filter((s) => s.kind !== "stay"), ...daySlots.filter((s) => s.kind === "stay")];

  try {
    const stops: MapStop[] = [];
    let anchor: { lat: number; lng: number } | null = null;
    for (const slot of ordered) {
      const info = describeSlot(plan, slot, "ko");
      if (!info) continue;
      const category = CATEGORY[slot.kind];
      // 식사·카페는 바로 앞 장소 가까이(NEAR_RADIUS_M)에서 먼저 찾고, 없으면 그날 첫 장소 반경, 그래도 없으면 지역 전체에서 찾는다.
      const prev = [...stops].reverse().find((s) => s.place)?.place ?? null;
      let found: Place[] = [];
      if (prev && category) found = await searchPlaces(info.mapQuery, { size: OPTIONS, near: prev, radius: NEAR_RADIUS_M, category });
      if (found.length === 0 && anchor) found = await searchPlaces(info.mapQuery, { size: OPTIONS, near: anchor, radius: DAY_RADIUS_M, category });
      if (found.length === 0) found = await searchPlaces(info.mapQuery, { size: OPTIONS, category });
      // 지도에서 이미 정한 가게가 있으면 그 가게로 잇고, 찾은 가게들은 "다른 가게" 후보로 보여 준다.
      const p = slot.place;
      const place: Place | null = p
        ? { name: p.name, address: "", phone: "", url: pinnedUrl(p), category: "", lat: p.lat, lng: p.lng, distance: null }
        : (found[0] ?? null);
      if (place && !anchor) anchor = { lat: place.lat, lng: place.lng };
      // 후보마다 바로 앞 장소에서 거리(m)를 붙여 고르기 쉽게 한다.
      const placeId = place ? kakaoPlaceId(place.url) : null;
      const options = found
        .filter((o) => kakaoPlaceId(o.url) !== placeId)
        .slice(0, OPTIONS - 1)
        .map((o) => ({ ...o, distance: prev ? Math.round(distanceKm(prev, o) * 1000) : o.distance }));
      stops.push({ slot: plan.slots.indexOf(slot), place, pinned: !!p, options });
    }

    const legs: MapLeg[] = stops.slice(1).map((stop, i) => {
      const a = stops[i].place;
      const b = stop.place;
      if (!a || !b) return null;
      // 길은 곧지 않으니 직선거리에 1.3 을 곱한다. 1.2km 안쪽은 걷고, 그 밖은 시내 평균 시속 35km 로 본다.
      const km = Math.round(distanceKm(a, b) * 1.3 * 10) / 10;
      if (km <= 1.2) return { km, min: Math.max(1, Math.round((km / 4.5) * 60)), mode: "walk" };
      return { km, min: Math.round((km / 35) * 60) + 5, mode: "car" };
    });

    return Response.json({ stops, legs }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
  } catch (e) {
    console.error("여행 지도 만들기 실패", e);
    return Response.json({ error: "fail" }, { status: 502 });
  }
}
