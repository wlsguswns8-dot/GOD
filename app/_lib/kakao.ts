import "server-only";

/**
 * 카카오 로컬(장소 검색) API. 키는 비밀이라 서버에서만 쓰고, 배포 설정의 KAKAO_REST_KEY 로 받는다.
 * 같은 검색은 하루 동안 다시 쓰도록 캐시해서 하루 호출 한도를 아낀다.
 */
export type Place = {
  name: string;
  address: string;
  phone: string;
  /** 카카오맵 장소 페이지. 영업시간·휴무일·사진이 여기 있다. */
  url: string;
  category: string;
  lat: number;
  lng: number;
  /** 기준점에서 거리(m). 기준점을 주고 찾았을 때만 있다. */
  distance: number | null;
};

/** 카카오 카테고리: 음식점, 카페, 숙박, 관광명소 */
export type PlaceCategory = "FD6" | "CE7" | "AD5" | "AT4";

export function kakaoReady() {
  return !!process.env.KAKAO_REST_KEY;
}

type Doc = {
  place_name: string;
  road_address_name: string;
  address_name: string;
  phone: string;
  place_url: string;
  category_name: string;
  x: string;
  y: string;
  distance?: string;
};

export async function searchPlaces(
  query: string,
  opt: { size?: number; near?: { lat: number; lng: number }; radius?: number; sort?: "accuracy" | "distance"; category?: PlaceCategory } = {},
): Promise<Place[]> {
  const key = process.env.KAKAO_REST_KEY;
  if (!key) throw new Error("KAKAO_REST_KEY 가 없습니다.");
  const params = new URLSearchParams({ query, size: String(Math.min(15, Math.max(1, opt.size ?? 5))) });
  if (opt.near) {
    params.set("x", String(opt.near.lng));
    params.set("y", String(opt.near.lat));
    if (opt.radius) params.set("radius", String(Math.min(20000, Math.round(opt.radius))));
  }
  if (opt.sort) params.set("sort", opt.sort);
  if (opt.category) params.set("category_group_code", opt.category);

  const res = await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?${params}`, {
    headers: { Authorization: `KakaoAK ${key}` },
    next: { revalidate: 60 * 60 * 24 },
  });
  if (!res.ok) throw new Error(`카카오 장소 검색 실패 ${res.status}`);
  const data = (await res.json()) as { documents?: Doc[] };
  return (data.documents ?? []).map((d) => ({
    name: d.place_name,
    address: d.road_address_name || d.address_name,
    phone: d.phone,
    url: d.place_url,
    category: d.category_name,
    lat: Number(d.y),
    lng: Number(d.x),
    distance: d.distance ? Number(d.distance) : null,
  }));
}

/** 두 지점 사이 거리(km). 지구를 공으로 본다. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** 한국 땅 안의 좌표인지. 브라우저가 보낸 위치를 그대로 믿지 않는다. */
export function inKorea(lat: number, lng: number) {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat > 32.5 && lat < 39 && lng > 124 && lng < 132;
}
