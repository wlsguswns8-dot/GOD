import type { L10n, Lang } from "./i18n";
import { PARTIES, type Plan, type SlotKind } from "./trip";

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
  adults: { ko: "어른", en: "Adults", ja: "大人", zh: "成人" },
  children: { ko: "아이", en: "Kids", ja: "子ども", zh: "儿童" },
  kidN: { ko: "아이 {n}", en: "Kid {n}", ja: "子ども{n}", zh: "孩子{n}" },
  ageN: { ko: "만 {n}세", en: "{n} yrs", ja: "{n}歳", zh: "{n}岁" },
  kidAgeNote: {
    ko: "아이 나이에 맞춰 키즈카페·동물원(어린아이)이나 과학관·워터파크(큰 아이)를 넣고, 7살보다 어린 아이가 있으면 짚라인 같은 액티비티는 빼요.",
    en: "We match places to each kid's age: kids cafes and zoos for little ones, science museums and water parks for older kids. Activities like ziplines are skipped if a kid is under 7.",
    ja: "子どもの年齢に合わせて、小さい子はキッズカフェや動物園、大きい子は科学館やウォーターパークを入れます。7歳未満がいればジップラインなどは外します。",
    zh: "按孩子年龄推荐：小孩去儿童咖啡馆、动物园，大孩子去科学馆、水上乐园。有7岁以下孩子时不安排滑索等项目。",
  },
  kidCostNote: {
    ko: "아이 요금은 만 4세 미만 무료, 13세 미만 절반으로 잡았어요.",
    en: "Kids under 4 are counted free, under 13 at half price.",
    ja: "子ども料金は4歳未満無料、13歳未満は半額で計算しています。",
    zh: "儿童费用按4岁以下免费、13岁以下半价计算。",
  },
  people: { ko: "어른 {a} · 아이 {k}", en: "{a} adults · {k} kids", ja: "大人{a}・子ども{k}", zh: "成人{a} · 儿童{k}" },
  boardTitle: { ko: "🗺️ 여행 룰렛 게시판", en: "🗺️ Trip Roulette Board", ja: "🗺️ 旅行ルーレット掲示板", zh: "🗺️ 旅行轮盘留言板" },
  boardLead: {
    ko: "다른 사람들이 룰렛으로 짠 여행 일정이에요. 마음에 들면 그대로 가져가서 고쳐 쓰세요.",
    en: "Trips other people planned with the wheel. Like one? Take it and make it yours.",
    ja: "みんながルーレットで作った旅行日程です。気に入ったらそのまま使ってアレンジしてください。",
    zh: "大家用轮盘排好的行程。喜欢的话可以直接拿去修改使用。",
  },
  boardLink: { ko: "여행 룰렛 게시판 보기", en: "See the trip board", ja: "旅行ルーレット掲示板を見る", zh: "查看旅行轮盘留言板" },
  boardEmpty: { ko: "아직 올라온 일정이 없어요. 첫 번째로 올려 보세요!", en: "No trips yet. Be the first to post one!", ja: "まだ日程がありません。最初に投稿してみよう！", zh: "还没有行程，来发第一篇吧！" },
  boardAll: { ko: "전체", en: "All", ja: "すべて", zh: "全部" },
  boardWrite: { ko: "나도 일정 짜서 올리기", en: "Plan and post my trip", ja: "自分も日程を作って投稿", zh: "我也来排行程并发布" },
  post: { ko: "📢 게시판에 올리기", en: "📢 Post to the board", ja: "📢 掲示板に投稿", zh: "📢 发布到留言板" },
  postTitle: { ko: "제목", en: "Title", ja: "タイトル", zh: "标题" },
  postBody: { ko: "한마디 (선택)", en: "A few words (optional)", ja: "ひとこと (任意)", zh: "说两句 (选填)" },
  postPlaceholder: {
    ko: "이 일정의 좋은 점, 가 보니 어땠는지, 팁 같은 걸 적어 주세요.",
    en: "Why you like this plan, how the trip went, or any tips.",
    ja: "この日程の良いところ、行ってみた感想、コツなどを書いてください。",
    zh: "写写这个行程的亮点、去过的感受或小贴士。",
  },
  postSubmit: { ko: "올리기", en: "Post", ja: "投稿", zh: "发布" },
  postLogin: { ko: "게시판에 올리려면 로그인해 주세요", en: "Log in to post", ja: "投稿にはログインが必要です", zh: "登录后才能发布" },
  postLoginGo: {
    ko: "로그인하러 가기 (짠 일정은 그대로 남아요)",
    en: "Go log in (your plan will be kept)",
    ja: "ログインする (日程はそのまま残ります)",
    zh: "去登录 (行程会保留)",
  },
  postTooMany: { ko: "게시판에는 하루 {n}개까지 올릴 수 있어요.", en: "You can post up to {n} trips a day.", ja: "投稿は1日{n}件までです。", zh: "每天最多发布{n}篇。" },
  draftRestored: { ko: "로그인 전에 짠 일정을 불러왔어요.", en: "We restored the plan you made before logging in.", ja: "ログイン前に作った日程を読み込みました。", zh: "已恢复登录前排好的行程。" },
  deletePost: { ko: "글 삭제", en: "Delete post", ja: "投稿を削除", zh: "删除帖子" },
  deletePostConfirm: { ko: "이 글을 삭제할까요?", en: "Delete this post?", ja: "この投稿を削除しますか？", zh: "要删除这篇帖子吗？" },
  prevPage: { ko: "← 이전", en: "← Prev", ja: "← 前へ", zh: "← 上一页" },
  nextPage: { ko: "다음 →", en: "Next →", ja: "次へ →", zh: "下一页 →" },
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
    ko: "가격은 대략적인 평균이에요. 장소 사이 이동은 30분으로 잡았어요.",
    en: "Prices are rough averages, and each move between places is counted as 30 minutes.",
    ja: "価格はおおよその平均で、移動は1回30分で計算しています。",
    zh: "价格为大致平均值，地点间移动按30分钟计算。",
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

  presetRegion: {
    ko: "📍 {region} 여행을 짜요. 지역 룰렛은 건너뛰어요.",
    en: "📍 Planning a trip to {region}. The region wheel is skipped.",
    ja: "📍 {region}への旅行を作ります。地域ルーレットは省略します。",
    zh: "📍 规划{region}之旅，跳过地区轮盘。",
  },
  presetClear: { ko: "지역도 룰렛으로 정하기", en: "Spin for the region too", ja: "地域もルーレットで決める", zh: "地区也用轮盘决定" },

  exampleTitle: { ko: "📌 운영자가 만든 예시 일정", en: "📌 Example plans by the site", ja: "📌 運営者の例の日程", zh: "📌 站长制作的示例行程" },
  exampleBadge: { ko: "예시", en: "Example", ja: "例", zh: "示例" },
  exampleNote: {
    ko: "회원이 올린 글이 아니라, 여행 룰렛으로 이렇게 짤 수 있다는 예시예요. 눌러서 지도·경비를 보고 '이 일정으로 시작하기'로 가져가 고쳐 쓰세요.",
    en: "Not member posts: examples of what the trip roulette can build. Open one to see the map and costs, then start from it.",
    ja: "会員の投稿ではなく、旅行ルーレットで作れる日程の例です。開いて地図と費用を見て、そのまま使えます。",
    zh: "这不是会员帖子，而是旅行轮盘可以生成的示例。点开查看地图和费用，也可以直接拿去修改。",
  },
  from: { ko: "출발 지역", en: "Leaving from", ja: "出発地", zh: "出发地" },
  fromNone: { ko: "고르지 않음 (교통비 빼기)", en: "Skip (no transport cost)", ja: "選ばない（交通費なし）", zh: "不选（不含交通费）" },
  move: { ko: "이동 수단", en: "Getting there", ja: "移動手段", zh: "交通方式" },
  moveCar: { ko: "🚗 자동차", en: "🚗 Car", ja: "🚗 車", zh: "🚗 自驾" },
  moveTransit: { ko: "🚆 기차·버스", en: "🚆 Train / bus", ja: "🚆 電車・バス", zh: "🚆 火车·大巴" },
  moveFlight: { ko: "비행기", en: "Flight", ja: "飛行機", zh: "飞机" },
  rentalCar: { ko: "렌터카", en: "rental car", ja: "レンタカー", zh: "租车" },
  sumTitle: { ko: "💰 한눈에 보는 여행 경비", en: "💰 Trip cost at a glance", ja: "💰 旅行費用まとめ", zh: "💰 旅行费用一览" },
  sumStay: { ko: "숙박", en: "Stay", ja: "宿泊", zh: "住宿" },
  sumFood: { ko: "식비", en: "Food", ja: "食費", zh: "餐费" },
  sumFun: { ko: "관광·카페", en: "Activities & cafes", ja: "観光・カフェ", zh: "观光·咖啡" },
  sumMove: { ko: "교통비 (왕복)", en: "Transport (round trip)", ja: "交通費（往復）", zh: "交通费（往返）" },
  sumMoveFrom: { ko: "{from} 출발 · {how} · 편도 약 {km}km", en: "From {from} · {how} · about {km} km one way", ja: "{from}発・{how}・片道約{km}km", zh: "从{from}出发 · {how} · 单程约{km}公里" },
  sumMoveFly: { ko: "{from} 출발 · {how}", en: "From {from} · {how}", ja: "{from}発・{how}", zh: "从{from}出发 · {how}" },
  sumMoveLocal: { ko: "같은 지역 안에서 이동 · {how}", en: "Getting around locally · {how}", ja: "同じ地域内の移動・{how}", zh: "同地区内移动 · {how}" },
  sumNoFrom: { ko: "출발 지역을 고르면 교통비도 넣어 계산해요.", en: "Pick where you leave from to include transport.", ja: "出発地を選ぶと交通費も計算します。", zh: "选择出发地即可计算交通费。" },
  sumTotal: { ko: "{n}명 합계", en: "Total for {n}", ja: "{n}人の合計", zh: "{n}人合计" },
  sumPer: { ko: "어른 1인", en: "per adult", ja: "大人1人", zh: "每位成人" },
  moveNote: {
    ko: "교통비는 거리로 어림잡았어요. 자동차는 기름값과 통행료를 차 한 대(4명)씩 나눴고, 기차·버스는 평균 요금이에요.",
    en: "Transport is estimated from distance: car costs (fuel and tolls) are split per car of 4, and train/bus uses average fares.",
    ja: "交通費は距離からの目安です。車はガソリン代と高速料金を1台（4人）で割り、電車・バスは平均運賃です。",
    zh: "交通费按距离估算：自驾按每车4人分摊油费和过路费，火车·大巴按平均票价。",
  },
  mapOpen: { ko: "🗺️ 지도와 동선 보기", en: "🗺️ Map & route", ja: "🗺️ 地図と動線を見る", zh: "🗺️ 查看地图和路线" },
  mapTitle: { ko: "🗺️ 지도와 동선", en: "🗺️ Map & route", ja: "🗺️ 地図と動線", zh: "🗺️ 地图和路线" },
  mapClose: { ko: "접기", en: "Close", ja: "閉じる", zh: "收起" },
  mapLoading: { ko: "실제 장소를 찾는 중…", en: "Finding real places…", ja: "実際の場所を探しています…", zh: "正在查找实际地点…" },
  mapErr: { ko: "지도를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.", en: "Couldn't load the map. Try again later.", ja: "地図を読み込めませんでした。しばらくしてからお試しください。", zh: "地图加载失败，请稍后再试。" },
  mapNone: { ko: "지도에서 맞는 곳을 찾지 못했어요", en: "No matching place found", ja: "地図で該当する場所が見つかりません", zh: "地图上没找到对应地点" },
  mapWalk: { ko: "🚶 걸어서 약 {m}분 ({km}km)", en: "🚶 About {m} min on foot ({km} km)", ja: "🚶 徒歩約{m}分（{km}km）", zh: "🚶 步行约{m}分钟（{km}公里）" },
  mapCar: { ko: "🚗 차로 약 {m}분 ({km}km)", en: "🚗 About {m} min by car ({km} km)", ja: "🚗 車で約{m}分（{km}km）", zh: "🚗 开车约{m}分钟（{km}公里）" },
  mapNote: {
    ko: "칸마다 카카오맵에서 가장 잘 맞는 실제 장소를 하나씩 골라 순서대로 이었어요. 이동 시간은 직선거리로 어림잡은 값이라 실제와 다를 수 있어요. 장소 이름을 누르면 영업시간·휴무일·가격을 확인할 수 있어요.",
    en: "Each item is matched to the best real place on Kakao Map and connected in order. Travel times are rough estimates from straight-line distance. Tap a place for hours and prices.",
    ja: "各項目にカカオマップで最も合う実際の場所を1つずつ選び、順番につなぎました。移動時間は直線距離からの目安です。場所名を押すと営業時間や価格を確認できます。",
    zh: "每一项都从Kakao地图中选出最匹配的实际地点并按顺序连接。移动时间按直线距离估算，可能与实际不同。点击地点可查看营业时间和价格。",
  },

  voteTitle: { ko: "👍 친구들 의견", en: "👍 Friends' votes", ja: "👍 友だちの意見", zh: "👍 朋友的意见" },
  voteHelp: {
    ko: "같이 가는 사람이 이 링크를 열고 칸마다 👍·👎를 누를 수 있어요. 👎가 많은 칸은 일정 고치기에서 다시 뽑아 보세요. 일정을 고치면 새 링크가 생기고 투표는 처음부터 다시 해요.",
    en: "Anyone with this link can vote 👍 or 👎 on each item. Reroll the ones with many 👎. Editing the plan makes a new link, and voting starts over.",
    ja: "このリンクを開いた人は項目ごとに👍・👎を押せます。👎が多い項目は編集で引き直しましょう。日程を変えると新しいリンクになり、投票はやり直しです。",
    zh: "打开此链接的人可以给每一项点👍或👎。👎多的项目可以在编辑时重新抽。修改行程会生成新链接，投票重新开始。",
  },
  voteUp: { ko: "좋아요", en: "Like", ja: "いいね", zh: "赞成" },
  voteDown: { ko: "별로예요", en: "Not for me", ja: "いまいち", zh: "不太想去" },
  voteErr: { ko: "투표를 저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요.", en: "Couldn't save your vote. Try again shortly.", ja: "投票を保存できませんでした。しばらくしてから押してください。", zh: "投票未能保存，请稍后再试。" },
  voteShare: {
    ko: "링크를 친구에게 보내면 칸마다 👍·👎 투표를 받을 수 있어요.",
    en: "Send the link to friends and they can vote 👍/👎 on each item.",
    ja: "リンクを友だちに送ると、項目ごとに👍・👎で投票してもらえます。",
    zh: "把链接发给朋友，他们可以给每一项投👍/👎。",
  },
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

/** 누가 가는지 한 줄로. 아이와 함께면 "어른 2 · 아이 2 (만 5세, 만 8세)" */
export function peopleText(plan: Pick<Plan, "kids" | "adults" | "kidAges" | "party">, lang: Lang) {
  if (!plan.kids) return PARTIES.find((p) => p.id === plan.party)?.label[lang] ?? "";
  const ages = plan.kidAges.map((n) => tx(lang, "ageN", { n })).join(", ");
  return `${tx(lang, "people", { a: plan.adults, k: plan.kidAges.length })}${ages ? ` (${ages})` : ""}`;
}
