import type { L10n, Lang } from "./i18n";
import type { SlotKind } from "./trip";

/** 여행 룰렛 화면 문구. 이 기능에서만 쓰므로 i18n.ts 대신 여기에 모아 둔다. */
const TX = {
  title: { ko: "🧳 여행 룰렛", en: "🧳 Trip Roulette", ja: "🧳 旅行ルーレット", zh: "🧳 旅行轮盘" },
  lead: {
    ko: "어디 갈지, 뭐 할지, 어디서 잘지, 뭘 먹을지. 룰렛이 정하면 일정표는 알아서 짜 드려요.",
    en: "Where to go, what to do, where to stay, what to eat. Let the wheel decide and we'll build the schedule.",
    ja: "どこへ行く？何をする？どこに泊まる？何を食べる？ルーレットが決めたら日程表は自動で作ります。",
    zh: "去哪、玩什么、住哪、吃什么，交给轮盘决定，行程表自动帮你排好。",
  },
  nights: { ko: "기간", en: "Length", ja: "期間", zh: "天数" },
  start: { ko: "출발일", en: "Departure", ja: "出発日", zh: "出发日" },
  back: { ko: "돌아오는 날", en: "Return", ja: "帰る日", zh: "返回日" },
  party: { ko: "인원", en: "Group size", ja: "人数", zh: "人数" },
  budget: { ko: "예산", en: "Budget", ja: "予算", zh: "预算" },
  style: { ko: "잘 곳", en: "Stay", ja: "宿泊", zh: "住宿" },
  styleLodging: { ko: "🏨 숙소", en: "🏨 Lodging", ja: "🏨 宿", zh: "🏨 住店" },
  styleCamping: { ko: "⛺ 캠핑", en: "⛺ Camping", ja: "⛺ キャンプ", zh: "⛺ 露营" },
  food: { ko: "음식 취향", en: "Food", ja: "食の好み", zh: "口味" },
  age: { ko: "연령대", en: "Age group", ja: "年代", zh: "年龄段" },
  kids: { ko: "아이와 함께", en: "With kids", ja: "子連れ", zh: "带孩子" },
  kidsHint: {
    ko: "아이와 함께 가면 '아이와 함께'를 눌러 주세요. 키즈카페·동물원 같은 곳을 넣어 드려요.",
    en: "Traveling with kids? Turn on 'With kids' for zoos, kids cafes and more.",
    ja: "子連れなら「子連れ」を押してください。キッズカフェや動物園などを入れます。",
    zh: "带孩子出行？请点“带孩子”，会加入儿童咖啡馆、动物园等地点。",
  },
  kidsOn: {
    ko: "키즈카페·동물원·아쿠아리움 같은 곳을 넣고, 늦은 밤 야경 명소와 모텔·게스트하우스·차박은 뺐어요.",
    en: "Added kid-friendly places like zoos and aquariums, and left out late-night spots, motels, guesthouses and car camping.",
    ja: "キッズカフェ・動物園・水族館などを入れ、夜景スポットやモーテル・ゲストハウス・車中泊は外しました。",
    zh: "已加入儿童咖啡馆、动物园、水族馆等，并去掉夜景、汽车旅馆、青年旅舍和车中泊。",
  },
  openFull: { ko: "큰 화면으로 보기 · 내 여행", en: "Open full page · My trips", ja: "大きな画面で見る・マイ旅行", zh: "全屏查看 · 我的旅行" },
  homeLead: {
    ko: "기간·인원만 고르면 지역부터 숙소, 음식까지 룰렛이 정하고 일정표를 짜 줘요. 로그인 없이 돼요.",
    en: "Pick dates and group size. The wheel picks the region, stay and food and builds a schedule. No login needed.",
    ja: "期間と人数を選ぶだけ。地域から宿、食事までルーレットが決めて日程表を作ります。ログイン不要。",
    zh: "只需选天数和人数，轮盘帮你决定地区、住宿和美食并排好行程。无需登录。",
  },
  go: { ko: "룰렛 돌리러 가기", en: "Start spinning", ja: "ルーレットを回す", zh: "开始转轮盘" },

  stepRegion: { ko: "① 어디로 갈까?", en: "① Where to?", ja: "① どこへ行く？", zh: "① 去哪儿？" },
  stepSight: { ko: "② 가서 뭐 할까?", en: "② What to do?", ja: "② 何をする？", zh: "② 玩什么？" },
  stepStay: { ko: "③ 어디서 잘까?", en: "③ Where to stay?", ja: "③ どこに泊まる？", zh: "③ 住哪儿？" },
  stepFood: { ko: "④ 뭐 먹을까?", en: "④ What to eat?", ja: "④ 何を食べる？", zh: "④ 吃什么？" },
  spin: { ko: "돌리기", en: "Spin", ja: "回す", zh: "转" },
  respin: { ko: "다시 돌리기", en: "Spin again", ja: "もう一回", zh: "再转一次" },
  next: { ko: "다음", en: "Next", ja: "次へ", zh: "下一步" },
  decided: { ko: "{x} 당첨!", en: "{x}!", ja: "{x}に決定！", zh: "就是{x}！" },
  pickRegion: { ko: "직접 고르기", en: "Choose myself", ja: "自分で選ぶ", zh: "自己选" },
  skipAll: { ko: "나머지는 알아서 채우기", en: "Fill in the rest for me", ja: "残りはおまかせ", zh: "剩下的自动安排" },
  restart: { ko: "처음부터", en: "Start over", ja: "最初から", zh: "重新开始" },

  day: { ko: "{n}일차", en: "Day {n}", ja: "{n}日目", zh: "第{n}天" },
  cost: { ko: "1인 예상 경비", en: "Estimated cost per person", ja: "1人あたりの予想費用", zh: "每人预计花费" },
  costTotal: { ko: "{n}명 합계 약 {sum}", en: "About {sum} for {n}", ja: "{n}人で約{sum}", zh: "{n}人合计约{sum}" },
  costNote: {
    ko: "교통비는 빠져 있고, 가격은 대략적인 평균이에요. 장소 사이 이동은 30분으로 잡았어요.",
    en: "Excludes transport. Prices are rough averages, and each move between places is counted as 30 minutes.",
    ja: "交通費は含みません。価格はおおよその平均で、移動は1回30分で計算しています。",
    zh: "不含交通费，价格为大致平均值，地点间移动按30分钟计算。",
  },
  mapHint: {
    ko: "이름을 누르면 지도에서 그 지역의 장소를 찾아요.",
    en: "Tap a name to search for places nearby on the map.",
    ja: "名前を押すと地図でその地域の場所を探します。",
    zh: "点击名称即可在地图上搜索该地区的地点。",
  },
  reroll: { ko: "다시 뽑기", en: "Re-roll", ja: "引き直す", zh: "重抽" },
  up: { ko: "위로", en: "Move up", ja: "上へ", zh: "上移" },
  down: { ko: "아래로", en: "Move down", ja: "下へ", zh: "下移" },
  remove: { ko: "빼기", en: "Remove", ja: "削除", zh: "删除" },
  minutes: { ko: "머무는 시간", en: "Time spent", ja: "滞在時間", zh: "停留时间" },
  add: { ko: "+ {x} 넣기", en: "+ Add {x}", ja: "+ {x}を追加", zh: "+ 添加{x}" },
  emptyDay: { ko: "이 날은 일정이 비어 있어요.", en: "Nothing planned for this day.", ja: "この日の予定は空です。", zh: "这一天还没有安排。" },

  save: { ko: "내 여행에 저장", en: "Save to my trips", ja: "マイ旅行に保存", zh: "保存到我的旅行" },
  saved: { ko: "저장했어요", en: "Saved", ja: "保存しました", zh: "已保存" },
  saveLogin: { ko: "저장은 로그인하면 할 수 있어요", en: "Log in to save", ja: "保存はログインが必要です", zh: "登录后可保存" },
  share: { ko: "일정 링크 복사", en: "Copy link", ja: "リンクをコピー", zh: "复制链接" },
  copied: { ko: "링크를 복사했어요. 같이 가는 사람에게 보내 보세요!", en: "Link copied. Send it to your travel buddies!", ja: "リンクをコピーしました。同行者に送ってみて！", zh: "链接已复制，发给同行的朋友吧！" },
  myTrips: { ko: "내 여행", en: "My trips", ja: "マイ旅行", zh: "我的旅行" },
  open: { ko: "열기", en: "Open", ja: "開く", zh: "打开" },
  del: { ko: "삭제", en: "Delete", ja: "削除", zh: "删除" },
  delConfirm: { ko: "이 여행을 삭제할까요?", en: "Delete this trip?", ja: "この旅行を削除しますか？", zh: "要删除这次旅行吗？" },
  err: { ko: "잠시 뒤에 다시 시도해 주세요.", en: "Please try again later.", ja: "しばらくしてからお試しください。", zh: "请稍后再试。" },
  tooMany: { ko: "여행은 {n}개까지 저장할 수 있어요. 안 쓰는 여행을 지워 주세요.", en: "You can save up to {n} trips. Delete one first.", ja: "保存できる旅行は{n}件までです。不要なものを削除してください。", zh: "最多可保存{n}个旅行，请先删除不需要的。" },

  sharedTitle: { ko: "누군가 짜 둔 여행 일정", en: "A shared trip plan", ja: "共有された旅行日程", zh: "朋友分享的行程" },
  useThis: { ko: "이 일정으로 시작하기", en: "Start from this plan", ja: "この日程で始める", zh: "以此行程开始" },
  makeMine: { ko: "나도 여행 룰렛 돌리기", en: "Spin my own trip", ja: "自分も旅行ルーレットを回す", zh: "我也来转旅行轮盘" },
  badLink: { ko: "일정 링크가 잘못됐어요.", en: "This plan link is broken.", ja: "日程リンクが正しくありません。", zh: "行程链接有误。" },
} satisfies Record<string, L10n>;

export type TripTextKey = keyof typeof TX;

export function tx(lang: Lang, key: TripTextKey, vars?: Record<string, string | number>) {
  let text: string = TX[key][lang];
  if (vars) for (const [name, v] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(v));
  return text;
}

export const KIND_LABEL: Record<SlotKind, L10n> = {
  sight: { ko: "관광", en: "Sightseeing", ja: "観光", zh: "观光" },
  meal: { ko: "식사", en: "Meal", ja: "食事", zh: "用餐" },
  cafe: { ko: "카페", en: "Cafe", ja: "カフェ", zh: "咖啡馆" },
  stay: { ko: "숙소", en: "Stay", ja: "宿泊", zh: "住宿" },
};
