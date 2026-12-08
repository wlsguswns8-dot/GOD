import type { L10n } from "./i18n";
import { addDays, encodePlan, unpackPlan, type Plan } from "./trip";

/**
 * 여행 룰렛 게시판 위에 보여 주는 운영자 예시 일정. 회원 글이 아니라 "예시"로 표시하고,
 * 누르면 공유 일정 화면으로 열어 그대로 가져가 고쳐 쓸 수 있다. 출발일은 볼 때마다 2주 뒤로 맞춘다.
 */
type Example = { title: L10n; note: L10n; raw: Record<string, unknown> };

const EXAMPLES: Example[] = [
  {
    title: {
      ko: "부산 1박 2일 바다·시장 먹방 코스",
      en: "Busan 2 days: beach and market food trip",
      ja: "釜山1泊2日 海と市場の食べ歩き",
      zh: "釜山两天一夜 海边与市场美食之旅",
    },
    note: {
      ko: "서울에서 기차로 내려가 바다를 보고 시장에서 먹는 20대 둘의 코스예요. 돼지국밥으로 시작해 낙곱새로 저녁을 먹고, 다음 날 밀면으로 마무리해요.",
      en: "Two friends in their 20s take the train from Seoul: beach, market, pork soup, nakgopsae, and milmyeon to finish.",
      ja: "20代2人がソウルから電車で。海と市場、テジクッパからナッコプセ、最後はミルミョン。",
      zh: "两位20多岁的朋友从首尔坐火车出发：海边、市场、猪肉汤饭、章鱼牛肠虾锅，最后来碗小麦冷面。",
    },
    raw: {
      r: "부산", n: 1, p: "two", b: "mid", y: "lodging", f: "local", a: "20", k: 0, ad: 2, ka: [], o: "서울", v: "transit",
      x: [
        [0, "s", "nature:0", 120], [0, "m", "돼지국밥", 60], [0, "s", "market:0", 90], [0, "c", "view", 60],
        [0, "m", "부산 낙곱새", 90], [0, "h", "hotel", 0],
        [1, "s", "walk:2", 90], [1, "m", "밀면", 60], [1, "c", "bakery", 60],
      ],
    },
  },
  {
    title: {
      ko: "강원 당일치기 바다 드라이브",
      en: "Gangwon day trip: seaside drive",
      ja: "江原 日帰り 海ドライブ",
      zh: "江原一日游 海边自驾",
    },
    note: {
      ko: "서울에서 차로 다녀오는 30대 둘의 당일치기예요. 해변과 포토스팟을 돌고 초당순두부와 장칼국수를 먹어요. 왕복 운전이 길어서 일정은 가볍게 잡았어요.",
      en: "A day trip by car from Seoul: beach, photo spots, chodang tofu and spicy kalguksu. Light schedule because of the long drive.",
      ja: "ソウルから車で日帰り。海とフォトスポット、チョダンスンドゥブとチャンカルグクス。運転が長いので軽めの日程。",
      zh: "从首尔开车一日往返：海边、拍照点、草堂嫩豆腐和酱刀切面。开车时间长，行程安排得轻松些。",
    },
    raw: {
      r: "강원", n: 0, p: "two", b: "mid", y: "lodging", f: "local", a: "30", k: 0, ad: 2, ka: [], o: "서울", v: "car",
      x: [
        [0, "s", "nature:0", 90], [0, "m", "강릉 초당순두부", 60], [0, "s", "landmark:2", 90], [0, "c", "view", 60],
        [0, "m", "강릉 장칼국수", 90],
      ],
    },
  },
  {
    title: {
      ko: "전주 1박 2일 아이와 함께 한옥 여행",
      en: "Jeonju 2 days with kids: hanok village",
      ja: "全州1泊2日 子どもと韓屋の旅",
      zh: "全州两天一夜 带孩子游韩屋",
    },
    note: {
      ko: "어른 둘과 만 6세·9세 아이가 대전에서 차로 가는 가족 여행이에요. 유적지와 공방 체험을 넣고, 아이도 잘 먹는 비빔밥·콩나물국밥·바지락죽으로 골랐어요. 숙소는 넷이 쓰기 좋은 펜션이에요.",
      en: "Two adults and kids aged 6 and 9 drive from Daejeon. Historic sites and a craft class, kid-friendly bibimbap and porridge, and a pension for four.",
      ja: "大人2人と6歳・9歳の子どもが大田から車で。遺跡と工房体験、子どもも食べやすいビビンバとお粥、4人で泊まれるペンション。",
      zh: "两位大人和6岁、9岁的孩子从大田开车出发：古迹和手作体验，孩子也爱吃的拌饭和粥，住适合四人的民宿。",
    },
    raw: {
      r: "전북", n: 1, p: "small", b: "mid", y: "lodging", f: "local", a: "30", k: 1, ad: 2, ka: [6, 9], o: "대전", v: "car",
      x: [
        [0, "s", "culture:2", 120], [0, "m", "전주비빔밥", 60], [0, "s", "experience:0", 90], [0, "c", "mood", 60],
        [0, "m", "전주 콩나물국밥", 90], [0, "h", "pension", 0],
        [1, "s", "market:0", 90], [1, "m", "부안 바지락죽", 60], [1, "c", "bakery", 60],
      ],
    },
  },
  {
    title: {
      ko: "제주 2박 3일 렌터카 커플 여행",
      en: "Jeju 3 days: couple's trip by rental car",
      ja: "済州2泊3日 レンタカーでカップル旅",
      zh: "济州三天两晚 情侣租车游",
    },
    note: {
      ko: "서울에서 비행기로 가서 렌터카로 도는 커플 코스예요. 바다, 루지, 수목원, 야경까지 넣었고 고기국수·흑돼지·갈치조림·해물뚝배기를 골고루 먹어요.",
      en: "Fly from Seoul and drive a rental car: beach, luge, arboretum and night views, with pork noodles, black pork, hairtail and seafood stew.",
      ja: "ソウルから飛行機、現地はレンタカー。海、リュージュ、樹木園、夜景、コギグクスや黒豚、太刀魚の煮付けも。",
      zh: "从首尔坐飞机，到了租车自驾：海边、斜坡滑车、树木园、夜景，吃猪肉面、黑猪肉、炖带鱼和海鲜砂锅。",
    },
    raw: {
      r: "제주", n: 2, p: "two", b: "high", y: "lodging", f: "local", a: "20", k: 0, ad: 2, ka: [], o: "서울", v: "car",
      x: [
        [0, "s", "nature:0", 120], [0, "m", "고기국수", 60], [0, "s", "landmark:2", 90], [0, "c", "view", 60],
        [0, "m", "제주 흑돼지", 90], [0, "h", "hotel", 0],
        [1, "s", "activity:3", 90], [1, "m", "갈치조림", 60], [1, "s", "nature:2", 120], [1, "c", "bakery", 60],
        [1, "s", "night:0", 60], [1, "m", "해물뚝배기", 90], [1, "h", "hotel", 0],
        [2, "s", "walk:2", 90], [2, "m", "성게미역국", 60], [2, "c", "mood", 60],
      ],
    },
  },
];

/** 예시 일정을 오늘 기준 출발일로 만들어 돌려준다. 잘못 적힌 예시는 빼고 서버 로그에 남긴다. */
export function tripExamples(today: string): { title: L10n; note: L10n; plan: Plan; code: string }[] {
  const start = addDays(today, 14);
  return EXAMPLES.flatMap((ex) => {
    const plan = unpackPlan({ ...ex.raw, d: start });
    if (!plan) {
      console.error("여행 예시 일정이 잘못됨", ex.title.ko);
      return [];
    }
    return [{ title: ex.title, note: ex.note, plan, code: encodePlan(plan) }];
  });
}
