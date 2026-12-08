import type { L10n, Lang } from "./i18n";
import { MENUS, type Category } from "./menus";
import { REGIONS, regionDistanceKm, type Region } from "./regions";
import { NO_AVOID, withoutAvoided, type Avoid } from "./food-filter";

/*
 * 여행 룰렛과 일정표. 지역 → 할 일 → 숙소 → 음식 순서로 룰렛을 돌리고,
 * 나머지 칸을 채워 날짜별·시간순 일정표를 만든다.
 * 실제 가게·숙소 이름은 아직 없어서, 각 칸은 "지역 + 종류" 지도 검색으로 이어 준다.
 * 이 파일은 브라우저와 서버(공유 화면) 양쪽에서 쓴다.
 */

/* ───────── 선택지 ───────── */

/** 박 수. 0 은 당일치기 */
export const NIGHTS = [0, 1, 2, 3] as const;

export type Party = "solo" | "two" | "small" | "group" | "big";
/** 인원 선택지. n 은 비용을 나눌 때 쓰는 대표 인원수다. */
export const PARTIES: { id: Party; n: number; label: L10n }[] = [
  { id: "solo", n: 1, label: { ko: "혼자", en: "Solo", ja: "ひとり", zh: "一个人" } },
  { id: "two", n: 2, label: { ko: "2명", en: "2 people", ja: "2人", zh: "2人" } },
  { id: "small", n: 4, label: { ko: "3~4명", en: "3–4 people", ja: "3〜4人", zh: "3~4人" } },
  { id: "group", n: 8, label: { ko: "5~10명", en: "5–10 people", ja: "5〜10人", zh: "5~10人" } },
  { id: "big", n: 15, label: { ko: "단체(11명 이상)", en: "Large group (11+)", ja: "団体(11人以上)", zh: "团体(11人以上)" } },
];

export type Budget = "low" | "mid" | "high";
/** 1인 하루 예산. cap 을 넘는 숙소·활동·메뉴는 룰렛에서 뺀다. */
export const BUDGETS: { id: Budget; cap: number; label: L10n }[] = [
  { id: "low", cap: 60000, label: { ko: "알뜰 (1인 하루 6만원 이하)", en: "Budget (under ₩60k/day each)", ja: "節約 (1人1日6万ウォン以下)", zh: "省钱 (每人每天6万韩元以下)" } },
  { id: "mid", cap: 120000, label: { ko: "보통 (1인 하루 12만원 정도)", en: "Standard (about ₩120k/day each)", ja: "ふつう (1人1日12万ウォン程度)", zh: "普通 (每人每天约12万韩元)" } },
  { id: "high", cap: Infinity, label: { ko: "넉넉 (상관없음)", en: "Comfortable (no limit)", ja: "ゆったり (気にしない)", zh: "宽裕 (不限)" } },
];

export type StayStyle = "lodging" | "camping";
export type FoodPref = "local" | "한식" | "중식" | "일식" | "양식";
export const FOOD_PREFS: { id: FoodPref; label: L10n }[] = [
  { id: "local", label: { ko: "지역 대표 음식", en: "Local specialties", ja: "地域の名物", zh: "地方特色菜" } },
  { id: "한식", label: { ko: "한식", en: "Korean", ja: "韓国料理", zh: "韩餐" } },
  { id: "중식", label: { ko: "중식", en: "Chinese", ja: "中華", zh: "中餐" } },
  { id: "일식", label: { ko: "일식", en: "Japanese", ja: "和食", zh: "日料" } },
  { id: "양식", label: { ko: "양식", en: "Western", ja: "洋食", zh: "西餐" } },
];

export type Age = "10" | "20" | "30" | "40" | "50";
export const AGES: { id: Age; label: L10n }[] = [
  { id: "10", label: { ko: "10대", en: "Teens", ja: "10代", zh: "10多岁" } },
  { id: "20", label: { ko: "20대", en: "20s", ja: "20代", zh: "20多岁" } },
  { id: "30", label: { ko: "30대", en: "30s", ja: "30代", zh: "30多岁" } },
  { id: "40", label: { ko: "40대", en: "40s", ja: "40代", zh: "40多岁" } },
  { id: "50", label: { ko: "50대 이상", en: "50+", ja: "50代以上", zh: "50岁以上" } },
];

/** 할 일(관광지) 종류. 고르면 그 안의 검색어 하나로 지도 검색을 연다. */
export type Activity = {
  id: string;
  emoji: string;
  label: L10n;
  /** 1인 예상 비용 */
  cost: number;
  /** 지도 검색어. 지역 이름 뒤에 붙인다. */
  keywords: L10n[];
  /** 이 연령대에만 나온다. 없으면 모든 연령대 */
  ages?: Age[];
  /** 아이와 함께일 때만 나온다. 이 나이(만) 범위의 아이가 한 명이라도 있어야 한다. */
  kidAge?: [number, number];
  /** 아이와 함께면 뺀다 */
  noKids?: boolean;
  /** 이보다 어린 아이가 있으면 뺀다 */
  minKidAge?: number;
};

const k = (ko: string, en: string, ja: string, zh: string): L10n => ({ ko, en, ja, zh });
const HOT = k("핫플레이스", "Hot spots", "話題のスポット", "网红打卡地");

export const ACTIVITIES: Activity[] = [
  // 연령대별 핫플레이스. 라벨은 같고 지도 검색어가 연령대에 맞게 다르다.
  {
    id: "hot10",
    emoji: "🎢",
    label: HOT,
    cost: 25000,
    ages: ["10"],
    keywords: [k("놀이공원", "amusement park", "遊園地", "游乐园"), k("방탈출 카페", "escape room", "脱出ゲーム", "密室逃脱"), k("인생네컷 거리", "photo booth street", "フォトブース通り", "大头贴街"), k("오락실", "arcade", "ゲームセンター", "电玩城")],
  },
  {
    id: "hot20",
    emoji: "🔥",
    label: HOT,
    cost: 15000,
    ages: ["20"],
    keywords: [k("핫플", "trendy spot", "話題のスポット", "网红店"), k("팝업스토어", "pop-up store", "ポップアップストア", "快闪店"), k("루프탑", "rooftop", "ルーフトップ", "屋顶酒吧"), k("카페거리", "cafe street", "カフェ通り", "咖啡街")],
  },
  {
    id: "hot30",
    emoji: "🔥",
    label: HOT,
    cost: 15000,
    ages: ["30"],
    keywords: [k("핫플", "trendy spot", "話題のスポット", "网红店"), k("소품샵", "boutique shop", "雑貨屋", "杂货店"), k("복합문화공간", "culture complex", "複合文化空間", "复合文化空间"), k("브런치 거리", "brunch street", "ブランチ通り", "早午餐街")],
  },
  {
    id: "hot40",
    emoji: "🚡",
    label: HOT,
    cost: 15000,
    ages: ["40", "50"],
    keywords: [k("케이블카", "cable car", "ケーブルカー", "缆车"), k("드라이브 코스", "scenic drive", "ドライブコース", "自驾路线"), k("사찰", "temple", "寺", "寺庙"), k("맛집 골목", "food alley", "グルメ横丁", "美食街")],
  },
  // 아이와 함께일 때만
  {
    id: "kids",
    emoji: "🧸",
    label: k("아이와 함께", "With kids", "子連れで", "亲子游"),
    cost: 15000,
    kidAge: [0, 7],
    keywords: [k("키즈카페", "kids cafe", "キッズカフェ", "儿童咖啡馆"), k("동물원", "zoo", "動物園", "动物园"), k("아쿠아리움", "aquarium", "水族館", "水族馆"), k("체험농장", "farm experience", "体験農場", "体验农场"), k("과학관", "science museum", "科学館", "科学馆"), k("테마파크", "theme park", "テーマパーク", "主题公园")],
  },
  {
    id: "kidsBig",
    emoji: "🎡",
    label: k("아이와 함께", "With kids", "子連れで", "亲子游"),
    cost: 25000,
    kidAge: [8, 17],
    keywords: [k("과학관", "science museum", "科学館", "科学馆"), k("테마파크", "theme park", "テーマパーク", "主题公园"), k("워터파크", "water park", "ウォーターパーク", "水上乐园"), k("역사 체험관", "history experience center", "歴史体験館", "历史体验馆")],
  },
  {
    id: "landmark",
    emoji: "📸",
    label: k("관광명소", "Landmarks", "観光名所", "旅游景点"),
    cost: 5000,
    keywords: [k("가볼만한곳", "must-see spots", "見どころ", "必去景点"), k("랜드마크", "landmark", "ランドマーク", "地标"), k("포토스팟", "photo spot", "フォトスポット", "拍照胜地")],
  },
  {
    id: "nature",
    emoji: "🏞️",
    label: k("자연경관", "Nature", "自然景観", "自然风光"),
    cost: 0,
    keywords: [k("해변", "beach", "ビーチ", "海滩"), k("계곡", "valley", "渓谷", "溪谷"), k("수목원", "arboretum", "樹木園", "植物园"), k("전망대", "observatory", "展望台", "观景台"), k("호수", "lake", "湖", "湖泊")],
  },
  {
    id: "culture",
    emoji: "🏛️",
    label: k("문화시설", "Culture", "文化施設", "文化设施"),
    cost: 5000,
    keywords: [k("박물관", "museum", "博物館", "博物馆"), k("미술관", "art museum", "美術館", "美术馆"), k("유적지", "historic site", "史跡", "历史遗迹")],
  },
  {
    id: "activity",
    emoji: "🚣",
    label: k("액티비티", "Activities", "アクティビティ", "户外活动"),
    cost: 30000,
    minKidAge: 7,
    keywords: [k("레일바이크", "rail bike", "レールバイク", "铁路自行车"), k("카약", "kayak", "カヤック", "皮划艇"), k("짚라인", "zipline", "ジップライン", "滑索"), k("루지", "luge", "リュージュ", "滑道车")],
  },
  {
    id: "walk",
    emoji: "🚶",
    label: k("산책·공원", "Walks & parks", "散歩・公園", "散步·公园"),
    cost: 0,
    keywords: [k("산책로", "walking trail", "散歩道", "散步路"), k("공원", "park", "公園", "公园"), k("둘레길", "trail", "トレイル", "环山步道")],
  },
  {
    id: "market",
    emoji: "🛍️",
    label: k("시장·쇼핑", "Markets & shopping", "市場・ショッピング", "市场·购物"),
    cost: 20000,
    keywords: [k("전통시장", "traditional market", "伝統市場", "传统市场"), k("쇼핑거리", "shopping street", "ショッピング街", "购物街")],
  },
  {
    id: "experience",
    emoji: "🏺",
    label: k("체험", "Hands-on", "体験", "体验"),
    cost: 25000,
    keywords: [k("공방 체험", "craft workshop", "工房体験", "手工坊体验"), k("농장 체험", "farm experience", "農場体験", "农场体验"), k("온천", "hot spring", "温泉", "温泉")],
  },
  {
    id: "night",
    emoji: "🌃",
    label: k("야경", "Night views", "夜景", "夜景"),
    cost: 0,
    noKids: true,
    keywords: [k("야경 명소", "night view", "夜景スポット", "夜景胜地"), k("야시장", "night market", "夜市", "夜市")],
  },
];

/** 숙소 종류. 1박 비용은 방(자리) 하나 값이고, cap 명까지 한 방에 묵는다고 본다. */
export type StayKind = {
  id: string;
  style: StayStyle;
  emoji: string;
  label: L10n;
  perUnit: number;
  cap: number;
  /** 이 인원에는 맞지 않는 숙소 */
  notFor?: Party[];
  /** 아이와 함께면 뺀다 */
  noKids?: boolean;
};

export const STAYS: StayKind[] = [
  { id: "hotel", style: "lodging", emoji: "🏨", label: k("호텔", "Hotel", "ホテル", "酒店"), perUnit: 150000, cap: 2 },
  { id: "pension", style: "lodging", emoji: "🏡", label: k("펜션", "Pension", "ペンション", "民宿别墅"), perUnit: 180000, cap: 4, notFor: ["solo"] },
  { id: "motel", style: "lodging", emoji: "🛏️", label: k("모텔", "Motel", "モーテル", "汽车旅馆"), perUnit: 70000, cap: 2, notFor: ["group", "big"], noKids: true },
  { id: "guesthouse", style: "lodging", emoji: "🎒", label: k("게스트하우스", "Guesthouse", "ゲストハウス", "青年旅舍"), perUnit: 35000, cap: 1, notFor: ["big"], noKids: true },
  { id: "campsite", style: "camping", emoji: "⛺", label: k("캠핑장", "Campsite", "キャンプ場", "露营地"), perUnit: 45000, cap: 4 },
  { id: "glamping", style: "camping", emoji: "🏕️", label: k("글램핑", "Glamping", "グランピング", "豪华露营"), perUnit: 160000, cap: 4 },
  { id: "autocamp", style: "camping", emoji: "🚙", label: k("오토캠핑", "Auto camping", "オートキャンプ", "汽车露营"), perUnit: 50000, cap: 4 },
  { id: "carcamp", style: "camping", emoji: "🚐", label: k("차박", "Car camping", "車中泊", "车中泊"), perUnit: 15000, cap: 2, notFor: ["group", "big"], noKids: true },
];

/** 카페 칸 */
export const CAFES: { id: string; emoji: string; label: L10n; cost: number }[] = [
  { id: "mood", emoji: "☕", label: k("감성 카페", "Cozy cafe", "おしゃれカフェ", "网红咖啡馆"), cost: 9000 },
  { id: "view", emoji: "🌅", label: k("뷰 맛집 카페", "Cafe with a view", "眺めのいいカフェ", "景观咖啡馆"), cost: 10000 },
  { id: "bakery", emoji: "🥐", label: k("베이커리 카페", "Bakery cafe", "ベーカリーカフェ", "面包咖啡馆"), cost: 12000 },
  { id: "tea", emoji: "🍵", label: k("전통 찻집", "Traditional tea house", "伝統茶屋", "传统茶馆"), cost: 9000 },
  { id: "dessert", emoji: "🍰", label: k("디저트 카페", "Dessert cafe", "デザートカフェ", "甜品店"), cost: 12000 },
];

/** 지역 대표 음식은 가격 정보가 없어서 한 끼 이 값으로 잡는다. */
const LOCAL_MEAL_COST = 15000;

/* ───────── 일정표 ───────── */

export type SlotKind = "sight" | "meal" | "cafe" | "stay";

/**
 * 일정 한 칸. pick 은 종류별로
 * sight: "활동id:검색어번호", meal: 음식 한국어 이름, cafe: 카페id, stay: 숙소id
 */
export type Slot = { id: string; day: number; kind: SlotKind; pick: string; min: number; place?: PinnedPlace };

/** 지도에서 "이 가게로 정하기"를 누른 실제 장소. id 는 카카오맵 장소 번호다. */
export type PinnedPlace = { name: string; lat: number; lng: number; id: string };

export function pinnedUrl(place: PinnedPlace) {
  return `https://place.map.kakao.com/${place.id}`;
}

/** 카카오 장소 주소(http://place.map.kakao.com/123)에서 장소 번호를 꺼낸다. */
export function kakaoPlaceId(url: string) {
  return url.match(/place\.map\.kakao\.com\/(\d{1,15})/)?.[1] ?? null;
}

function parsePinned(raw: unknown): PinnedPlace | null {
  if (!Array.isArray(raw)) return null;
  const [name, lat, lng, id] = raw as unknown[];
  if (typeof name !== "string" || !name.trim() || name.length > 60) return null;
  if (typeof lat !== "number" || typeof lng !== "number" || lat < 33 || lat > 39 || lng < 124 || lng > 132) return null;
  if (typeof id !== "string" || !/^\d{1,15}$/.test(id)) return null;
  return { name: name.trim(), lat, lng, id };
}

export type Plan = {
  region: string;
  /** 출발일 YYYY-MM-DD */
  start: string;
  nights: number;
  party: Party;
  budget: Budget;
  style: StayStyle;
  food: FoodPref;
  age: Age;
  /** 아이와 함께 가는지 */
  kids: boolean;
  /** 어른 수. 아이와 함께일 때 쓴다. */
  adults: number;
  /** 아이마다 나이(만). 아이와 함께일 때 쓴다. */
  kidAges: number[];
  /** 출발하는 시·도. 고르면 왕복 교통비를 어림잡아 넣는다. */
  from: string | null;
  /** 이동 수단 */
  move: Move;
  /** 운명 모드: 슬롯에서 나온 조합을 다시 돌리지 않고 그대로 간다. */
  fate: boolean;
  slots: Slot[];
};

export type PlanSettings = Omit<Plan, "region" | "slots">;

export type Move = "car" | "transit";
export const MOVES: Move[] = ["car", "transit"];

export const MIN_OPTIONS = [30, 60, 90, 120, 180, 240] as const;
/** 장소 사이 이동 시간. 실제 거리는 아직 계산하지 않아서 한 번에 이만큼 잡는다. */
export const MOVE_MIN = 30;
const MAX_SLOTS = 60;
/** 어른·아이를 합쳐 고를 수 있는 사람 수 */
export const MAX_PEOPLE = 20;
/** 아이로 치는 최대 나이(만) */
export const MAX_KID_AGE = 17;

export const KIND_EMOJI: Record<SlotKind, string> = { sight: "📍", meal: "🍽️", cafe: "☕", stay: "🛏️" };

function partyN(party: Party) {
  return PARTIES.find((p) => p.id === party)?.n ?? 2;
}

function budgetCap(budget: Budget) {
  return BUDGETS.find((b) => b.id === budget)?.cap ?? Infinity;
}

/** 사람 수로 인원 구간을 정한다. 아이와 함께일 때 어른과 아이 수로 숙소 조건을 맞춘다. */
export function partyFromCount(n: number): Party {
  if (n <= 1) return "solo";
  if (n === 2) return "two";
  if (n <= 4) return "small";
  if (n <= 10) return "group";
  return "big";
}

/** 아이 요금 비율. 만 4세 미만은 대개 무료, 13세 미만은 절반 정도로 잡는다. */
function kidShare(age: number) {
  return age < 4 ? 0 : age < 13 ? 0.5 : 1;
}

/** 일행 전체 예상 경비. 아이와 함께면 어른과 아이 나이로, 아니면 대표 인원수로 센다. */
export function groupTotal(plan: Plan, perPerson: number) {
  if (!plan.kids) return { people: partyN(plan.party), total: perPerson * partyN(plan.party) };
  const share = plan.adults + plan.kidAges.reduce((sum, age) => sum + kidShare(age), 0);
  return { people: plan.adults + plan.kidAges.length, total: Math.round(perPerson * share) };
}

/** 숙소 1박 1인 비용 */
export function stayCostPerPerson(stay: StayKind, party: Party) {
  const n = partyN(party);
  return Math.round((stay.perUnit * Math.ceil(n / stay.cap)) / n);
}

export function findRegion(id: string): Region | null {
  return REGIONS.find((r) => r.id === id) ?? null;
}

/* 룰렛에 올릴 후보. 예산과 인원에 맞지 않는 것은 뺀다. 다 빠지면 가장 싼 것을 남긴다. */

export function activityPool(s: Pick<PlanSettings, "budget" | "age" | "kids" | "kidAges">): Activity[] {
  const cap = budgetCap(s.budget);
  const ages = s.kids ? s.kidAges : [];
  const youngest = ages.length ? Math.min(...ages) : null;
  // 연령대에 맞고, 함께 가는 아이 나이에 맞는 것만 남긴다.
  const fit = ACTIVITIES.filter((a) => {
    if (a.ages && !a.ages.includes(s.age)) return false;
    if (a.kidAge) {
      const [min, max] = a.kidAge;
      if (!ages.some((x) => x >= min && x <= max)) return false;
    }
    if (s.kids && a.noKids) return false;
    if (youngest !== null && a.minKidAge !== undefined && youngest < a.minKidAge) return false;
    return true;
  });
  const ok = fit.filter((a) => a.cost <= cap * 0.4);
  return ok.length ? ok : fit.filter((a) => a.cost === 0);
}

/** 숙소와 캠핑을 섞어서 룰렛에 올린다. */
export function stayPool({ party, budget, kids }: Pick<PlanSettings, "party" | "budget" | "kids">): StayKind[] {
  const cap = budgetCap(budget);
  const fit = STAYS.filter((s) => !s.notFor?.includes(party) && !(kids && s.noKids));
  const ok = fit.filter((s) => stayCostPerPerson(s, party) <= cap * 0.5);
  if (ok.length) return ok;
  return [...fit].sort((a, b) => stayCostPerPerson(a, party) - stayCostPerPerson(b, party)).slice(0, 1);
}

export type FoodOption = { name: string; label: L10n; emoji: string; cost: number };

/** 음식 후보. 못 먹는 음식(avoid)은 빼되, 다 빠지면 빼기 전 목록을 쓴다. */
export function foodPool(region: Region, pref: FoodPref, budget: Budget, avoid: Avoid = NO_AVOID): FoodOption[] {
  const all = foodPoolAll(region, pref, budget);
  const ok = withoutAvoided(all, (f) => ({ ko: f.name, en: f.label.en }), avoid);
  return ok.length > 0 ? ok : all;
}

function foodPoolAll(region: Region, pref: FoodPref, budget: Budget): FoodOption[] {
  if (pref === "local") {
    return region.foods.map((f) => ({ name: f.name.ko, label: f.name, emoji: f.emoji, cost: LOCAL_MEAL_COST }));
  }
  const cap = budgetCap(budget);
  const list = MENUS.filter((m) => m.category === (pref as Category));
  const ok = list.filter((m) => m.price <= cap * 0.3);
  return (ok.length ? ok : list).map((m) => ({ name: m.name, label: m.label, emoji: m.emoji, cost: m.price }));
}

/** 음식 이름으로 찾는다. 지역 음식이 먼저고, 없으면 메뉴 목록에서 찾는다. */
export function findFood(region: Region, name: string): FoodOption | null {
  const local = region.foods.find((f) => f.name.ko === name);
  if (local) return { name, label: local.name, emoji: local.emoji, cost: LOCAL_MEAL_COST };
  const menu = MENUS.find((m) => m.name === name);
  return menu ? { name, label: menu.label, emoji: menu.emoji, cost: menu.price } : null;
}

export function sightPick(activity: Activity, keywordIndex: number) {
  return `${activity.id}:${keywordIndex}`;
}

function parseSight(pick: string) {
  const [id, index] = pick.split(":");
  const activity = ACTIVITIES.find((a) => a.id === id);
  if (!activity) return null;
  const keyword = activity.keywords[Number(index)] ?? activity.keywords[0];
  return { activity, keyword };
}

/** 칸 하나를 화면에 보여줄 정보. mapQuery 는 한국어 지도 검색어다. */
export function describeSlot(plan: Pick<Plan, "region" | "party">, slot: Slot, lang: Lang) {
  const region = findRegion(plan.region);
  const where = region?.short.ko ?? "";
  if (slot.kind === "sight") {
    const s = parseSight(slot.pick);
    if (!s) return null;
    return {
      emoji: s.activity.emoji,
      title: `${s.activity.label[lang]} · ${s.keyword[lang]}`,
      mapQuery: `${where} ${s.keyword.ko}`,
      cost: s.activity.cost,
    };
  }
  if (slot.kind === "meal") {
    const food = region ? findFood(region, slot.pick) : null;
    if (!food) return null;
    return { emoji: food.emoji, title: food.label[lang], mapQuery: `${where} ${food.name}`, cost: food.cost };
  }
  if (slot.kind === "cafe") {
    const cafe = CAFES.find((c) => c.id === slot.pick);
    if (!cafe) return null;
    return { emoji: cafe.emoji, title: cafe.label[lang], mapQuery: `${where} ${cafe.label.ko}`, cost: cafe.cost };
  }
  const stay = STAYS.find((s) => s.id === slot.pick);
  if (!stay) return null;
  return {
    emoji: stay.emoji,
    title: stay.label[lang],
    mapQuery: `${where} ${stay.label.ko}`,
    cost: stayCostPerPerson(stay, plan.party),
  };
}

/* ───────── 일정 만들기 ───────── */

function randomOf<T>(list: T[], avoid: (item: T) => boolean = () => false): T {
  const fresh = list.filter((x) => !avoid(x));
  const from = fresh.length ? fresh : list;
  return from[Math.floor(Math.random() * from.length)];
}

export function newSlotId() {
  return Math.random().toString(36).slice(2, 9);
}

/** 이 칸에 새로 넣을 값. 이미 일정에 있는 것은 되도록 피한다. */
export function rollPick(plan: Plan, kind: SlotKind, current?: string, avoid: Avoid = NO_AVOID): string {
  const used = new Set(plan.slots.filter((s) => s.kind === kind).map((s) => s.pick));
  if (current) used.add(current);
  const region = findRegion(plan.region) ?? REGIONS[0];
  if (kind === "sight") {
    const options = activityPool(plan).flatMap((a) => a.keywords.map((_, i) => sightPick(a, i)));
    return randomOf(options, (p) => used.has(p));
  }
  if (kind === "meal") return randomOf(foodPool(region, plan.food, plan.budget, avoid), (f) => used.has(f.name)).name;
  if (kind === "cafe") return randomOf(CAFES, (c) => used.has(c.id)).id;
  return randomOf(stayPool(plan), (s) => s.id === current).id;
}

export const DEFAULT_MIN: Record<SlotKind, number> = { sight: 120, meal: 60, cafe: 60, stay: 0 };

/** 하루 일정의 뼈대. 마지막 날(여행이 하루 넘게 이어질 때)은 일찍 돌아가도록 짧게 잡는다. */
function dayTemplate(day: number, isLast: boolean, multiDay: boolean): { kind: SlotKind; min: number }[] {
  if (isLast && multiDay) {
    return [
      { kind: "sight", min: 90 },
      { kind: "meal", min: 60 },
      { kind: "cafe", min: 60 },
    ];
  }
  // 첫날 11:00 시작이면 점심 13:00, 저녁 18:30 쯤. 둘째 날부터는 10:00 에 시작해 관광을 하나 더 넣는다.
  return [
    { kind: "sight", min: 90 },
    { kind: "meal", min: 60 },
    { kind: "sight", min: 120 },
    { kind: "cafe", min: 60 },
    ...(day > 0 ? [{ kind: "sight" as const, min: 60 }] : []),
    { kind: "meal", min: 90 },
  ];
}

/**
 * 룰렛으로 정한 것(seed)을 넣고 나머지를 채워 일정을 만든다.
 * 첫 관광은 할 일 룰렛, 숙소는 숙소 룰렛, 첫 식사는 음식 룰렛 결과다.
 */
export function buildPlan(
  settings: PlanSettings,
  region: string,
  seed: { sight?: string; stay?: string; meal?: string },
  avoid: Avoid = NO_AVOID,
): Plan {
  const plan: Plan = { ...settings, region, slots: [] };
  const days = settings.nights + 1;
  const stay = seed.stay ?? (settings.nights > 0 ? rollPick(plan, "stay") : undefined);
  for (let day = 0; day < days; day++) {
    for (const { kind, min } of dayTemplate(day, day === days - 1, days > 1)) {
      let pick: string;
      if (kind === "sight" && seed.sight && !plan.slots.some((s) => s.kind === "sight")) pick = seed.sight;
      else if (kind === "meal" && seed.meal && !plan.slots.some((s) => s.kind === "meal")) pick = seed.meal;
      else pick = rollPick(plan, kind, undefined, avoid);
      plan.slots.push({ id: newSlotId(), day, kind, pick, min });
    }
    if (day < settings.nights && stay) plan.slots.push({ id: newSlotId(), day, kind: "stay", pick: stay, min: 0 });
  }
  return plan;
}

/** 하루를 시작하는 시각(분). 첫날은 이동하느라 조금 늦게 시작한다. */
export function dayStart(day: number) {
  return day === 0 ? 11 * 60 : 10 * 60;
}

/** 칸마다 시작 시각(분)을 계산한다. 앞 칸 시간과 이동 시간을 더해 나간다. 숙소는 하루의 끝에 둔다. */
export function slotTimes(slots: Slot[]): Map<string, number> {
  const times = new Map<string, number>();
  const days = [...new Set(slots.map((s) => s.day))];
  for (const day of days) {
    let t = dayStart(day);
    const list = slots.filter((s) => s.day === day);
    for (const s of list.filter((x) => x.kind !== "stay")) {
      times.set(s.id, t);
      t += s.min + MOVE_MIN;
    }
    for (const s of list.filter((x) => x.kind === "stay")) times.set(s.id, t);
  }
  return times;
}

export function clock(min: number) {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** 1인 예상 경비 (교통비 제외) */
export function planCost(plan: Plan) {
  return plan.slots.reduce((sum, s) => sum + (describeSlot(plan, s, "ko")?.cost ?? 0), 0);
}

/** 출발일에서 day 일 뒤의 날짜 YYYY-MM-DD */
export function addDays(start: string, day: number) {
  const d = new Date(`${start}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + day);
  return d.toISOString().slice(0, 10);
}

const LOCALE: Record<Lang, string> = { ko: "ko-KR", en: "en-US", ja: "ja-JP", zh: "zh-CN" };

/** 12. 20. (토) 처럼 짧은 날짜 */
export function dateLabel(date: string, lang: Lang) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(LOCALE[lang], {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    timeZone: "UTC",
  });
}

/* ───────── 공유 주소와 저장 ───────── */

const KIND_CODE: Record<SlotKind, string> = { sight: "s", meal: "m", cafe: "c", stay: "h" };
const CODE_KIND: Record<string, SlotKind> = { s: "sight", m: "meal", c: "cafe", h: "stay" };

/** 주소에 넣기 좋게 짧은 배열로 줄인다. */
export function packPlan(plan: Plan) {
  return {
    r: plan.region,
    d: plan.start,
    n: plan.nights,
    p: plan.party,
    b: plan.budget,
    y: plan.style,
    f: plan.food,
    a: plan.age,
    k: plan.kids ? 1 : 0,
    ad: plan.adults,
    ka: plan.kids ? plan.kidAges : [],
    o: plan.from ?? "",
    v: plan.move,
    fm: plan.fate ? 1 : 0,
    x: plan.slots.map((s) => {
      const base: unknown[] = [s.day, KIND_CODE[s.kind], s.pick, s.min];
      if (s.place) base.push([s.place.name, s.place.lat, s.place.lng, s.place.id]);
      return base;
    }),
  };
}

function oneOf<T extends string>(v: unknown, list: readonly T[]): T | null {
  return typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : null;
}

/** 공유 주소나 DB 에서 온 값을 검사해서 일정으로 되돌린다. 누구나 주소를 고칠 수 있으므로 하나도 믿지 않는다. */
export function unpackPlan(raw: unknown): Plan | null {
  if (!raw || typeof raw !== "object") return null;
  const { r, d, n, p, b, y, f, a, k, ad, ka, o, v, fm, x } = raw as Record<string, unknown>;
  const region = findRegion(typeof r === "string" ? r : "");
  const start = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
  const nights = typeof n === "number" && (NIGHTS as readonly number[]).includes(n) ? n : null;
  const party = oneOf(p, PARTIES.map((item) => item.id));
  const budget = oneOf(b, BUDGETS.map((item) => item.id));
  const style = oneOf(y, ["lodging", "camping"] as const);
  const food = oneOf(f, FOOD_PREFS.map((item) => item.id));
  // 연령대와 아이 동반은 나중에 생겨서, 예전 링크에는 없을 수 있다.
  const age = oneOf(a, AGES.map((item) => item.id)) ?? "20";
  const kids = k === 1;
  // 어른·아이 수도 나중에 생겼다. 없거나 이상하면 어른 2명, 아이 없음으로 본다.
  const adults = typeof ad === "number" && Number.isInteger(ad) && ad >= 1 && ad <= MAX_PEOPLE ? ad : 2;
  const kidAges = Array.isArray(ka)
    ? (ka as unknown[])
        .filter((v): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= MAX_KID_AGE)
        .slice(0, MAX_PEOPLE)
    : [];
  if (!region || !start || nights === null || !party || !budget || !style || !food || !Array.isArray(x)) return null;

  // 출발지와 이동 수단도 나중에 생겼다. 없으면 교통비를 빼고 자동차로 본다.
  const from = typeof o === "string" ? (findRegion(o)?.id ?? null) : null;
  const move = oneOf(v, MOVES) ?? "car";
  const plan: Plan = { region: region.id, start, nights, party, budget, style, food, age, kids, adults, kidAges, from, move, fate: fm === 1, slots: [] };
  for (const item of (x as unknown[]).slice(0, MAX_SLOTS)) {
    if (!Array.isArray(item)) return null;
    const [day, code, pick, min, pin] = item as unknown[];
    const kind = typeof code === "string" ? CODE_KIND[code] : undefined;
    if (typeof day !== "number" || !Number.isInteger(day) || day < 0 || day > nights) return null;
    if (!kind || typeof pick !== "string" || pick.length > 60) return null;
    if (typeof min !== "number" || !Number.isInteger(min) || min < 0 || min > 600) return null;
    const slot: Slot = { id: newSlotId(), day, kind, pick, min };
    const place = parsePinned(pin);
    if (place) slot.place = place;
    if (!describeSlot(plan, slot, "ko")) return null;
    plan.slots.push(slot);
  }
  return plan;
}

/** 일정을 주소에 넣을 문자열로 바꾼다 (UTF-8 → base64url). 브라우저와 서버 모두에서 돈다. */
export function encodePlan(plan: Plan) {
  const bytes = new TextEncoder().encode(JSON.stringify(packPlan(plan)));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodePlan(code: string): Plan | null {
  try {
    if (code.length > 8000) return null;
    const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return unpackPlan(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

/** 저장 목록에 보여줄 제목. 예: 강원 · 12. 20. (토) 1박 2일 */
export function planTitle(plan: Plan, lang: Lang) {
  const region = findRegion(plan.region);
  return `${region?.short[lang] ?? plan.region} · ${dateLabel(plan.start, lang)} ${nightsLabel(plan.nights, lang)}`;
}

export function nightsLabel(nights: number, lang: Lang) {
  if (nights === 0) return { ko: "당일치기", en: "Day trip", ja: "日帰り", zh: "一日游" }[lang];
  const days = nights + 1;
  return { ko: `${nights}박 ${days}일`, en: `${nights}N ${days}D`, ja: `${nights}泊${days}日`, zh: `${days}天${nights}晚` }[lang];
}

/** 일정에서 조건만 꺼낸다. */
export function settingsOf(plan: Plan): PlanSettings {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 조건만 남기려고 지역과 칸을 뺀다
  const { region, slots, ...settings } = plan;
  return settings;
}

/* ───── 교통비와 비용 나눠 보기 ───── */

/** 자동차 1km 비용(원): 기름값 약 130원 + 고속도로 통행료 약 70원 */
const CAR_WON_PER_KM = 200;
/** 기차·고속버스 1인 1km 요금(원). KTX 는 더 비싸고 버스는 더 싸서 중간으로 잡는다. */
const TRANSIT_WON_PER_KM = 120;
/** 도착한 뒤 하루 동안 돌아다니는 데 드는 값: 차는 약 40km, 대중교통·택시는 1인 1만 원 */
const LOCAL_CAR_KM_PER_DAY = 40;
const LOCAL_TRANSIT_PER_DAY = 10000;
/** 제주 왕복 항공(1인)과 렌터카(하루 1대) */
const JEJU_FLIGHT = 100000;
const JEJU_RENTAL_PER_DAY = 60000;
/** 차 한 대에 타는 사람 수 */
const CAR_SEATS = 4;

/** 경비 계산 기준 페이지(/trip/cost)에 그대로 보여 주는 값들. 여기 값을 바꾸면 그 페이지도 같이 바뀐다. */
export const COST_RULES = {
  carWonPerKm: CAR_WON_PER_KM,
  transitWonPerKm: TRANSIT_WON_PER_KM,
  localCarKmPerDay: LOCAL_CAR_KM_PER_DAY,
  localTransitPerDay: LOCAL_TRANSIT_PER_DAY,
  jejuFlight: JEJU_FLIGHT,
  jejuRentalPerDay: JEJU_RENTAL_PER_DAY,
  carSeats: CAR_SEATS,
  localMealCost: LOCAL_MEAL_COST,
  roadFactor: 1.3,
};

export type TransportCost = {
  /** 출발지에서 여행지까지 길 거리(km, 편도). 같은 지역이면 0 */
  km: number;
  /** 제주처럼 비행기를 타야 하는지 */
  flight: boolean;
  /** 일행 전체 왕복 교통비 */
  total: number;
  /** 어른 1명 몫 */
  perAdult: number;
};

function peopleCount(plan: Plan) {
  return plan.kids ? plan.adults + plan.kidAges.length : partyN(plan.party);
}

/** 요금을 나눌 몫. 아이는 나이에 따라 0~1명으로 센다. */
function fareShares(plan: Plan) {
  return plan.kids ? plan.adults + plan.kidAges.reduce((sum, age) => sum + kidShare(age), 0) : partyN(plan.party);
}

/** 왕복 교통비를 거리로 어림잡는다. 출발지를 안 골랐으면 null */
export function transportCost(plan: Plan): TransportCost | null {
  if (!plan.from) return null;
  const straight = regionDistanceKm(plan.from, plan.region);
  if (straight === null) return null;
  const days = plan.nights + 1;
  const people = Math.max(1, peopleCount(plan));
  const shares = Math.max(1, fareShares(plan));
  const cars = Math.ceil(people / CAR_SEATS);
  // 길은 곧지 않아서 직선거리에 1.3 을 곱한다. 같은 지역이면 오가는 거리는 없다.
  const km = plan.from === plan.region ? 0 : Math.round(straight * 1.3);
  const flight = plan.from !== plan.region && (plan.from === "제주" || plan.region === "제주");

  let total: number;
  if (flight) {
    // 비행기 값에, 차로 가면 도착해서 렌터카를 빌리는 값을 더한다.
    total =
      JEJU_FLIGHT * shares +
      (plan.move === "car"
        ? cars * (JEJU_RENTAL_PER_DAY * days + LOCAL_CAR_KM_PER_DAY * days * CAR_WON_PER_KM)
        : LOCAL_TRANSIT_PER_DAY * days * shares);
  } else if (plan.move === "car") {
    total = cars * (km * 2 + LOCAL_CAR_KM_PER_DAY * days) * CAR_WON_PER_KM;
  } else {
    total = (km * 2 * TRANSIT_WON_PER_KM + LOCAL_TRANSIT_PER_DAY * days) * shares;
  }
  total = Math.round(total / 1000) * 1000;
  return { km, flight, total, perAdult: Math.round(total / shares / 100) * 100 };
}

export type CostBreakdown = {
  /** 1인(어른) 몫. 교통비는 빠져 있다. */
  stay: number;
  food: number;
  fun: number;
  /** 일행 전체 */
  people: number;
  stayTotal: number;
  foodTotal: number;
  funTotal: number;
  transport: TransportCost | null;
  total: number;
  perAdult: number;
};

/** 숙박·식비·즐길 거리(관광·카페)·교통비를 나눠서 일행 전체와 1인 몫을 센다. */
export function costBreakdown(plan: Plan): CostBreakdown {
  let stay = 0;
  let food = 0;
  let fun = 0;
  for (const s of plan.slots) {
    const cost = describeSlot(plan, s, "ko")?.cost ?? 0;
    if (s.kind === "stay") stay += cost;
    else if (s.kind === "meal") food += cost;
    else fun += cost;
  }
  const g = (perPerson: number) => groupTotal(plan, perPerson).total;
  const transport = transportCost(plan);
  const stayTotal = g(stay);
  const foodTotal = g(food);
  const funTotal = g(fun);
  return {
    stay,
    food,
    fun,
    people: groupTotal(plan, 0).people,
    stayTotal,
    foodTotal,
    funTotal,
    transport,
    total: stayTotal + foodTotal + funTotal + (transport?.total ?? 0),
    perAdult: stay + food + fun + (transport?.perAdult ?? 0),
  };
}
