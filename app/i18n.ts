/* 화면에 나오는 문구를 한국어·영어·일본어로 모아 둔다. 메뉴·지역 이름은 menus.ts, regions.ts 에 있다. */

export type Lang = "ko" | "en" | "ja";
export type L10n = Record<Lang, string>;

export const LANGS: { id: Lang; label: string }[] = [
  { id: "ko", label: "한국어" },
  { id: "en", label: "English" },
  { id: "ja", label: "日本語" },
];

export const LANG_COOKIE = "lang";

export function isLang(v: unknown): v is Lang {
  return v === "ko" || v === "en" || v === "ja";
}

/** 쿠키에 고른 언어가 없으면 브라우저 언어(Accept-Language)를 보고 정한다. 셋 다 아니면 영어. */
export function detectLang(cookie: string | undefined, acceptLanguage: string | null): Lang {
  if (isLang(cookie)) return cookie;
  if (!acceptLanguage) return "ko";
  for (const part of acceptLanguage.split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLang(code)) return code;
  }
  return "en";
}

export const HTML_LANG: Record<Lang, string> = { ko: "ko", en: "en", ja: "ja" };
export const DATE_LOCALE: Record<Lang, string> = { ko: "ko-KR", en: "en-US", ja: "ja-JP" };

const MESSAGES = {
  "site.name": { ko: "오늘 저녁 뭐 먹지", en: "What Should I Eat?", ja: "今日なに食べる？" },
  "site.desc": {
    ko: "오늘도 수고한 당신을 위한 랜덤 저녁 메뉴 추천",
    en: "Can't decide what to eat in Korea? Let the roulette pick a Korean meal for you.",
    ja: "韓国で何を食べるか迷ったら、ルーレットにおまかせ。",
  },
  "lang.label": { ko: "언어 선택", en: "Language", ja: "言語" },
  "nav.home": { ko: "처음 화면으로", en: "Back to start", ja: "最初の画面へ" },

  /* 로그인·회원가입 */
  "auth.intro": {
    ko: "로그인하면 내가 돌린 룰렛 기록이 저장돼요.",
    en: "Log in to save your roulette history.",
    ja: "ログインするとルーレットの記録が保存されます。",
  },
  "auth.login": { ko: "로그인", en: "Log in", ja: "ログイン" },
  "auth.signup": { ko: "회원가입", en: "Sign up", ja: "新規登録" },
  "auth.admin": { ko: "🔐 관리자", en: "🔐 Admin", ja: "🔐 管理者" },
  "auth.adminLogin": { ko: "🔐 관리자 로그인", en: "🔐 Admin login", ja: "🔐 管理者ログイン" },
  "auth.signupDone": {
    ko: "회원가입이 완료됐어요! 로그인해 주세요.",
    en: "You're signed up! Please log in.",
    ja: "登録が完了しました！ログインしてください。",
  },
  "auth.id": { ko: "아이디", en: "Username", ja: "ID" },
  "auth.password": { ko: "비밀번호", en: "Password", ja: "パスワード" },
  "auth.nickname": { ko: "닉네임", en: "Nickname", ja: "ニックネーム" },
  "auth.checking": { ko: "확인 중...", en: "Checking...", ja: "確認中..." },
  "auth.back": { ko: "← 처음으로", en: "← Back", ja: "← 最初に戻る" },
  "auth.checkDup": { ko: "중복확인", en: "Check", ja: "重複確認" },
  "auth.idPlaceholder": {
    ko: "영문 소문자·숫자·_ 4~20자",
    en: "4–20 lowercase letters, digits, _",
    ja: "英小文字・数字・_ で4〜20文字",
  },
  "auth.nickPlaceholder": { ko: "2~12자", en: "2–12 characters", ja: "2〜12文字" },
  "auth.pwPlaceholder": { ko: "6자 이상", en: "At least 6 characters", ja: "6文字以上" },
  "auth.pressCheck": { ko: "중복확인을 눌러주세요.", en: "Please check availability.", ja: "重複確認を押してください。" },
  "auth.signingUp": { ko: "가입 중...", en: "Signing up...", ja: "登録中..." },
  "auth.needChecks": {
    ko: "아이디와 닉네임 중복확인을 마치면 가입할 수 있어요.",
    en: "Check your username and nickname to sign up.",
    ja: "IDとニックネームの重複確認が済むと登録できます。",
  },

  /* 입력 검사·서버 응답 */
  "err.username": {
    ko: "아이디는 영문 소문자, 숫자, _ 로 4~20자여야 해요.",
    en: "Username must be 4–20 lowercase letters, digits or _.",
    ja: "IDは英小文字・数字・_ で4〜20文字にしてください。",
  },
  "err.usernameReserved": { ko: "사용할 수 없는 아이디예요.", en: "This username isn't available.", ja: "このIDは使用できません。" },
  "err.nicknameLength": {
    ko: "닉네임은 2~12자여야 해요.",
    en: "Nickname must be 2–12 characters.",
    ja: "ニックネームは2〜12文字にしてください。",
  },
  "err.nicknameSpace": {
    ko: "닉네임에는 띄어쓰기를 쓸 수 없어요.",
    en: "Nickname can't contain spaces.",
    ja: "ニックネームにスペースは使えません。",
  },
  "err.password": {
    ko: "비밀번호는 6~64자여야 해요.",
    en: "Password must be 6–64 characters.",
    ja: "パスワードは6〜64文字にしてください。",
  },
  "err.server": {
    ko: "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
    en: "Something went wrong on the server. Please try again shortly.",
    ja: "サーバーで問題が発生しました。しばらくしてからもう一度お試しください。",
  },
  "ok.username": { ko: "사용할 수 있는 아이디예요.", en: "This username is available.", ja: "このIDは使用できます。" },
  "err.usernameTaken": {
    ko: "이미 사용 중인 아이디예요.",
    en: "This username is already taken.",
    ja: "このIDはすでに使われています。",
  },
  "ok.nickname": { ko: "사용할 수 있는 닉네임이에요.", en: "This nickname is available.", ja: "このニックネームは使用できます。" },
  "err.nicknameTaken": {
    ko: "이미 사용 중인 닉네임이에요.",
    en: "This nickname is already taken.",
    ja: "このニックネームはすでに使われています。",
  },
  "err.race": {
    ko: "그 사이에 누군가 같은 아이디·닉네임·이메일로 가입했어요. 다시 확인해 주세요.",
    en: "Someone just took that username, nickname or email. Please check again.",
    ja: "そのID・ニックネーム・メールアドレスが先に使われてしまいました。もう一度確認してください。",
  },
  "err.login": {
    ko: "아이디 또는 비밀번호가 맞지 않아요.",
    en: "Incorrect username or password.",
    ja: "IDまたはパスワードが違います。",
  },
  "err.adminLogin": {
    ko: "관리자 아이디 또는 비밀번호가 맞지 않아요.",
    en: "Incorrect admin username or password.",
    ja: "管理者IDまたはパスワードが違います。",
  },
  "err.relogin": { ko: "다시 로그인해 주세요.", en: "Please log in again.", ja: "もう一度ログインしてください。" },
  "err.noMenu": { ko: "조건에 맞는 메뉴가 없어요.", en: "No dishes match these options.", ja: "条件に合うメニューがありません。" },
  "err.soldOut": {
    ko: "오늘은 여기까지! 내일 다시 만나요.",
    en: "That's all for today! See you tomorrow.",
    ja: "今日はここまで！また明日。",
  },
  "err.noCredits": { ko: "크래딧이 부족해요.", en: "Not enough credits.", ja: "クレジットが足りません。" },
  "err.chargeLimit": {
    ko: "오늘 결제 한도에 도달했어요.",
    en: "You've reached today's top-up limit.",
    ja: "本日のチャージ上限に達しました。",
  },
  "err.network": {
    ko: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.",
    en: "Couldn't reach the server. Please try again shortly.",
    ja: "サーバーに接続できませんでした。しばらくしてからお試しください。",
  },
  "err.payment": {
    ko: "결제 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
    en: "Something went wrong with the payment. Please try again.",
    ja: "決済中に問題が発生しました。もう一度お試しください。",
  },

  /* 룰렛 화면 */
  "app.hello": { ko: "👋 {name}님", en: "👋 Hi, {name}", ja: "👋 {name}さん" },
  "app.logout": { ko: "로그아웃", en: "Log out", ja: "ログアウト" },
  "app.heading": {
    ko: "오늘도 수고한 당신을 위한 저녁 메뉴",
    en: "Can't decide what to eat? Let the roulette choose!",
    ja: "何を食べるか迷ったら、ルーレットにおまかせ！",
  },
  "app.steps": { ko: "진행 단계", en: "Progress", ja: "進行状況" },
  "step.price": { ko: "가격대", en: "Budget", ja: "予算" },
  "step.situation": { ko: "상황", en: "Occasion", ja: "シーン" },
  "step.roulette": { ko: "룰렛", en: "Roulette", ja: "ルーレット" },
  "app.pickPrice": { ko: "가격대를 골라주세요", en: "Choose your budget", ja: "予算を選んでください" },
  "app.perPerson": { ko: "1인 기준 예상 가격이에요.", en: "Estimated price per person.", ja: "1人あたりの目安価格です。" },
  "app.dopamine": { ko: "🔥 도파민 🔥", en: "🔥 DOPAMINE 🔥", ja: "🔥 ドーパミン 🔥" },
  "app.dopamineHint": {
    ko: "전국 랜덤 지역 + 음식, 먹고 인증까지!",
    en: "Random region + local food anywhere in Korea. Eat it and prove it!",
    ja: "全国ランダムな地域＋グルメ、食べて証拠写真まで！",
  },
  "app.pickSituation": { ko: "어떤 상황인가요?", en: "What's the occasion?", ja: "どんなシーンですか？" },
  "app.budget": { ko: "가격대: {range}", en: "Budget: {range}", ja: "予算：{range}" },
  "app.menuCount": { ko: "메뉴 {n}개", en: "{n} dishes", ja: "メニュー{n}件" },
  "app.rePrice": { ko: "← 가격대 다시 고르기", en: "← Change budget", ja: "← 予算を選び直す" },
  "app.restart": { ko: "조건 다시 고르기", en: "Change options", ja: "条件を選び直す" },
  "app.freeLeft": { ko: "무료 남은 횟수", en: "Free spins left", ja: "無料の残り回数" },
  "app.paidLeft": { ko: "유료 남은 횟수", en: "Paid spins left", ja: "有料の残り回数" },
  "app.credits": { ko: "보유 크래딧", en: "Credits", ja: "保有クレジット" },
  "app.empty": {
    ko: "이 조건에 맞는 메뉴가 없어요. 카테고리나 가격대를 바꿔보세요.",
    en: "No dishes match. Try another category or budget.",
    ja: "条件に合うメニューがありません。カテゴリーや予算を変えてみてください。",
  },
  "app.estPrice": { ko: "예상 가격 약 {price}", en: "About {price}", ja: "目安価格 約{price}" },
  "app.perPersonShort": { ko: "(1인 기준)", en: "(per person)", ja: "(1人あたり)" },
  "app.showStaff": {
    ko: "",
    en: "In Korean — show this to the staff",
    ja: "韓国語表記（お店の人に見せてください）",
  },
  "app.findNearby": { ko: "근처 {name} 맛집 찾기", en: "Find {name} nearby", ja: "近くの{name}のお店を探す" },
  "app.starveBonus": { ko: "+{n} 크래딧 보너스!", en: "+{n} bonus credits!", ja: "+{n}クレジットのボーナス！" },
  "app.zeroPrice": { ko: "예상 가격 0원", en: "Price: ₩0", ja: "目安価格 0ウォン" },
  "app.starveText": {
    ko: "오늘은 공복의 날… 대신 보너스 크래딧을 드려요.",
    en: "A day of fasting… here are some bonus credits instead.",
    ja: "今日は空腹の日…代わりにボーナスクレジットをどうぞ。",
  },
  starve: { ko: "굶는다", en: "Go hungry", ja: "ごはん抜き" },
  "spin.go": { ko: "룰렛 돌리기", en: "Spin the roulette", ja: "ルーレットを回す" },
  "spin.spinning": { ko: "두구두구두구...", en: "Drumroll...", ja: "ドゥルルルル..." },
  "spin.charge": {
    ko: "크래딧 충전하고 돌리기 ({price})",
    en: "Top up credits and spin ({price})",
    ja: "クレジットをチャージして回す（{price}）",
  },
  "spin.paid": { ko: "{n} 크래딧으로 돌리기", en: "Spin for {n} credits", ja: "{n}クレジットで回す" },
  "spin.again": { ko: "한 번 더 돌리기", en: "Spin again", ja: "もう一度回す" },
  "app.footnote1": {
    ko: "후보 메뉴 {count}개 · 하루 무료 {free}회, 이후 1회당 {cost} (최대 {max}회 {total}까지)",
    en: "{count} candidates · {free} free spins a day, then {cost} per spin (up to {max} spins, {total})",
    ja: "候補{count}件・1日無料{free}回、以降1回{cost}（最大{max}回・{total}まで）",
  },
  "app.footnote2": {
    ko: "횟수는 매일 자정(한국시간)에 다시 채워져요 · 크래딧은 그대로 남아요",
    en: "Spins reset every day at midnight (Korea time) · Credits carry over",
    ja: "回数は毎日0時（韓国時間）にリセット・クレジットはそのまま残ります",
  },
  "app.footnote3": {
    ko: "굶는다 {pct}% 확률 · 당첨 시 {bonus} 크래딧 보너스",
    en: "{pct}% chance of “Go hungry” · wins {bonus} bonus credits",
    ja: "「ごはん抜き」{pct}%の確率・当たると{bonus}クレジットのボーナス",
  },
  "app.history": { ko: "📜 내 룰렛 기록 보기", en: "📜 My roulette history", ja: "📜 ルーレットの記録" },
  "wheel.aria": { ko: "룰렛 후보: {list}", en: "Roulette options: {list}", ja: "ルーレットの候補：{list}" },

  /* 결제 */
  "pay.title": { ko: "크래딧 충전", en: "Top up credits", ja: "クレジットチャージ" },
  "pay.desc": {
    ko: "무료 룰렛을 모두 썼어요. {price}을 결제하면 {amount} 크래딧이 충전되고, 1회 돌릴 수 있어요.",
    en: "You've used all your free spins. Pay {price} to get {amount} credits — enough for one spin.",
    ja: "無料ルーレットを使い切りました。{price}を支払うと{amount}クレジットがチャージされ、1回回せます。",
  },
  "pay.amount": { ko: "결제 금액", en: "Amount", ja: "お支払い金額" },
  "pay.chargesLeft": { ko: "오늘 남은 결제 횟수", en: "Top-ups left today", ja: "本日の残りチャージ回数" },
  "pay.mock": {
    ko: "테스트용 모의 결제예요. 실제로 돈이 나가지 않습니다.",
    en: "This is a test payment. You will not be charged.",
    ja: "テスト用の模擬決済です。実際には請求されません。",
  },
  "pay.cancel": { ko: "취소", en: "Cancel", ja: "キャンセル" },
  "pay.paying": { ko: "결제 중...", en: "Processing...", ja: "決済中..." },
  "pay.limit": { ko: "결제 한도 도달", en: "Limit reached", ja: "上限に達しました" },
  "pay.pay": { ko: "{price} 결제", en: "Pay {price}", ja: "{price}を支払う" },

  /* 룰렛 기록 */
  "hist.title": { ko: "📜 내 룰렛 기록", en: "📜 My roulette history", ja: "📜 ルーレットの記録" },
  "hist.close": { ko: "닫기", en: "Close", ja: "閉じる" },
  "hist.total": { ko: "총 룰렛", en: "Total spins", ja: "合計" },
  "hist.times": { ko: "{n}회", en: "{n}", ja: "{n}回" },
  "hist.starveCount": { ko: "굶는다 당첨", en: "Went hungry", ja: "ごはん抜き" },
  "hist.sum": { ko: "예상 금액 합계", en: "Estimated total", ja: "目安金額の合計" },
  "hist.empty": { ko: "아직 돌린 룰렛이 없어요.", en: "No spins yet.", ja: "まだルーレットを回していません。" },
  "hist.bonus": { ko: "보너스 크래딧 당첨", en: "Won bonus credits", ja: "ボーナスクレジット獲得" },
  "hist.approx": { ko: "약 {price}", en: "~{price}", ja: "約{price}" },
  "hist.clear": { ko: "기록 모두 지우기", en: "Clear history", ja: "記録をすべて削除" },
  "hist.confirm": {
    ko: "룰렛 기록을 모두 지울까요?",
    en: "Clear all roulette history?",
    ja: "ルーレットの記録をすべて削除しますか？",
  },

  /* 푸터 */
  "foot.tagline": {
    ko: "고민은 룰렛이 할게요. 당신은 맛있게 먹기만 하세요.",
    en: "Let the roulette do the thinking. You just enjoy the food.",
    ja: "悩むのはルーレットに任せて、あなたはおいしく食べるだけ。",
  },
  "foot.maker": { ko: "만든 사람: {name}", en: "Made by {name}", ja: "制作：{name}" },
  "foot.contact": { ko: "문의:", en: "Contact:", ja: "お問い合わせ：" },
  "foot.address": { ko: "주소: {addr}", en: "Address: {addr}", ja: "住所：{addr}" },
  "foot.links": { ko: "사이트 링크", en: "Site links", ja: "サイトリンク" },
  "foot.rss": { ko: "📡 RSS 구독", en: "📡 RSS feed", ja: "📡 RSS購読" },
  "foot.note": {
    ko: "메뉴 가격은 1인 기준 예상 금액이며, 실제 가격은 지역과 가게에 따라 달라요.",
    en: "Menu prices are per-person estimates and vary by area and restaurant.",
    ja: "メニューの価格は1人あたりの目安で、地域やお店によって異なります。",
  },

  /* 도파민 모드 */
  "dop.ready": { ko: "준비됐어?!!", en: "READY?!!", ja: "準備はいい？！！" },
  "dop.heart": {
    ko: "심장 터질 준비 됐지?! 🔥🔥🔥",
    en: "Is your heart ready to explode?! 🔥🔥🔥",
    ja: "心臓バクバクの準備はできた？！🔥🔥🔥",
  },
  "dop.desc": {
    ko: "전국 어디로 튈지 아무도 몰라! 룰렛이 고른 지역, 룰렛이 고른 음식, 무조건 먹고 인증까지 간다!!!",
    en: "Nobody knows where in Korea you'll end up! The roulette picks the region, the roulette picks the food — you eat it and prove it!!!",
    ja: "韓国のどこに飛ぶかは誰にも分からない！ルーレットが選んだ地域、ルーレットが選んだ料理、絶対に食べて証拠写真まで！！！",
  },
  "dop.go": { ko: "가자아아아!!! 🔥", en: "LET'S GOOO!!! 🔥", ja: "行くぞおおお！！！🔥" },
  "dop.scared": { ko: "← 무서워요, 돌아갈래요", en: "← Too scary, take me back", ja: "← 怖いので戻ります" },
  "dop.wheelTitle": { ko: "🇰🇷 전국 랜덤 룰렛", en: "🇰🇷 Random Korea Roulette", ja: "🇰🇷 全国ランダムルーレット" },
  "dop.wheelSub": {
    ko: "17개 시·도 중 오늘의 목적지는?!",
    en: "Which of Korea's 17 regions is today's destination?!",
    ja: "17の市・道から今日の目的地は？！",
  },
  "dop.region": { ko: "오늘의 지역", en: "Today's region", ja: "今日の地域" },
  "dop.mustEat": { ko: "먹어야 할 음식", en: "You must eat", ja: "食べるべき料理" },
  "dop.find": { ko: "{region} {food} 맛집 찾기", en: "Find {food} in {region}", ja: "{region}の{food}のお店を探す" },
  "dop.picking": { ko: "음식 고르는 중... 🥁", en: "Picking your food... 🥁", ja: "料理を選んでいます... 🥁" },
  "dop.toProof": {
    ko: "📸 먹고 인증샷 찍으러 가기",
    en: "📸 Eat it & take a proof photo",
    ja: "📸 食べて証拠写真を撮る",
  },
  "dop.spin": { ko: "돌려!!! 🔥", en: "SPIN IT!!! 🔥", ja: "回せ！！！🔥" },
  "dop.loadingPhoto": { ko: "사진 불러오는 중...", en: "Loading photo...", ja: "写真を読み込み中..." },
  "dop.pickPhoto": {
    ko: "사진 찍기 / 앨범에서 고르기",
    en: "Take a photo / Choose from album",
    ja: "写真を撮る / アルバムから選ぶ",
  },
  "dop.badPhoto": {
    ko: "이 사진은 열 수 없어요. JPG나 PNG 사진으로 다시 올려주세요.",
    en: "Can't open this photo. Please upload a JPG or PNG.",
    ja: "この写真は開けません。JPGかPNGで再度アップロードしてください。",
  },
  "dop.repick": { ko: "다시 고르기", en: "Choose again", ja: "選び直す" },
  "dop.homeBack": { ko: "← 처음으로", en: "← Home", ja: "← 最初へ" },
  "dop.more": { ko: "한 번 더 도파민 🔥", en: "More dopamine 🔥", ja: "もう一回ドーパミン 🔥" },

  /* AI 상담원 채팅창 */
  "chat.open": { ko: "상담원에게 물어보기", en: "Ask our assistant", ja: "アシスタントに質問する" },
  "chat.close": { ko: "상담 창 닫기", en: "Close chat", ja: "チャットを閉じる" },
  "chat.title": { ko: "포장마차 상담원", en: "Assistant", ja: "アシスタント" },
  "chat.subtitle": {
    ko: "사이트 사용법을 물어보거나 문의를 남기세요",
    en: "Ask how the site works or leave us a message",
    ja: "使い方の質問やお問い合わせはこちら",
  },
  "chat.greeting": {
    ko: "어서 오세요! 룰렛 규칙이나 메뉴가 궁금하면 물어보세요. 운영자에게 남길 말이 있으면 문의도 받아 드려요.",
    en: "Welcome! Ask me about the roulette rules or menus. I can also pass a message to the site owner.",
    ja: "いらっしゃいませ！ルーレットのルールやメニューについて聞いてください。運営者へのお問い合わせも受け付けます。",
  },
  "chat.placeholder": { ko: "메시지를 입력하세요", en: "Type a message", ja: "メッセージを入力" },
  "chat.send": { ko: "보내기", en: "Send", ja: "送信" },
  "chat.thinking": { ko: "답을 쓰는 중...", en: "Writing a reply...", ja: "返信を作成中..." },
  "chat.suggest1": { ko: "이 사이트 뭐 하는 데야?", en: "What is this site?", ja: "このサイトは何？" },
  "chat.suggest2": { ko: "문의 남길게요", en: "I'd like to leave a message", ja: "問い合わせしたいです" },
  "chat.err.bad": { ko: "메시지를 다시 보내 주세요.", en: "Please send your message again.", ja: "メッセージをもう一度送ってください。" },
  "chat.err.limit": {
    ko: "오늘 상담은 20번까지예요. 내일 다시 이용해 주세요.",
    en: "You've reached today's limit of 20 messages. Please come back tomorrow.",
    ja: "本日のご相談は20回までです。また明日ご利用ください。",
  },
  "chat.err.busy": {
    ko: "상담이 몰려 있어요. 잠시 뒤에 다시 보내 주세요.",
    en: "The assistant is busy. Please try again in a moment.",
    ja: "混み合っています。少し待ってからもう一度送ってください。",
  },
  "chat.err.server": {
    ko: "상담원이 지금 답할 수 없어요. 잠시 뒤에 다시 시도해 주세요.",
    en: "The assistant can't reply right now. Please try again later.",
    ja: "現在アシスタントが応答できません。しばらくしてからお試しください。",
  },
  "chat.err.refusal": {
    ko: "이 질문에는 답할 수 없어요. 문의 남겨 주세요.",
    en: "I can't answer that. Please leave us a message.",
    ja: "その質問にはお答えできません。お問い合わせを残してください。",
  },
  "chat.err.empty": { ko: "잘 모르겠어요. 문의 남겨 주세요.", en: "I'm not sure. Please leave us a message.", ja: "よく分かりません。お問い合わせを残してください。" },

  /* 이메일·비밀번호 찾기 */
  "auth.email": { ko: "이메일", en: "Email", ja: "メールアドレス" },
  "auth.emailPlaceholder": {
    ko: "비밀번호를 잊었을 때 찾는 데 써요",
    en: "Used to recover your password",
    ja: "パスワードを忘れたときに使います",
  },
  "auth.forgot": { ko: "비밀번호를 잊으셨나요?", en: "Forgot your password?", ja: "パスワードをお忘れですか？" },
  "auth.forgotTitle": { ko: "🔑 비밀번호 찾기", en: "🔑 Reset password", ja: "🔑 パスワード再設定" },
  "auth.forgotDesc": {
    ko: "아이디나 가입한 이메일을 적어주세요. 비밀번호를 다시 정하는 링크를 메일로 보내드려요.",
    en: "Enter your username or email. We'll email you a link to set a new password.",
    ja: "IDか登録したメールアドレスを入力してください。パスワード再設定のリンクをメールでお送りします。",
  },
  "auth.identifier": { ko: "아이디 또는 이메일", en: "Username or email", ja: "IDまたはメールアドレス" },
  "auth.sendLink": { ko: "재설정 메일 보내기", en: "Send reset link", ja: "再設定メールを送る" },
  "auth.sending": { ko: "보내는 중...", en: "Sending...", ja: "送信中..." },
  "err.email": {
    ko: "이메일 주소를 확인해 주세요.",
    en: "Please check your email address.",
    ja: "メールアドレスを確認してください。",
  },
  "err.emailTaken": {
    ko: "이미 가입에 쓰인 이메일이에요.",
    en: "This email is already in use.",
    ja: "このメールアドレスはすでに使われています。",
  },
  "err.resetIdentifier": {
    ko: "아이디나 이메일을 적어주세요.",
    en: "Please enter your username or email.",
    ja: "IDかメールアドレスを入力してください。",
  },
  "err.mailOff": {
    ko: "지금은 메일을 보낼 수 없어요. 상담원에게 문의를 남겨 주세요.",
    en: "We can't send email right now. Please leave a message with our assistant.",
    ja: "現在メールを送信できません。アシスタントにお問い合わせください。",
  },
  "err.resetExpired": {
    ko: "링크가 만료됐거나 이미 사용됐어요. 비밀번호 찾기를 다시 해 주세요.",
    en: "This link has expired or was already used. Please request a new one.",
    ja: "リンクの有効期限が切れているか、すでに使われています。もう一度お試しください。",
  },
  "err.wrongPassword": { ko: "비밀번호가 맞지 않아요.", en: "Incorrect password.", ja: "パスワードが違います。" },
  "ok.resetSent": {
    ko: "가입된 계정이면 재설정 메일을 보냈어요. 메일함(스팸함도)을 확인해 주세요.",
    en: "If that account exists, we've sent a reset email. Check your inbox (and spam folder).",
    ja: "登録済みのアカウントなら再設定メールを送りました。受信トレイ（迷惑メールも）を確認してください。",
  },
  "ok.reset": {
    ko: "비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요.",
    en: "Your password has been changed. Please log in with your new password.",
    ja: "パスワードを変更しました。新しいパスワードでログインしてください。",
  },
  "ok.emailSaved": { ko: "이메일을 저장했어요.", en: "Email saved.", ja: "メールアドレスを保存しました。" },
  "reset.title": { ko: "🔑 새 비밀번호 정하기", en: "🔑 Set a new password", ja: "🔑 新しいパスワードを設定" },
  "reset.new": { ko: "새 비밀번호", en: "New password", ja: "新しいパスワード" },
  "reset.confirm": { ko: "새 비밀번호 확인", en: "Confirm new password", ja: "新しいパスワード（確認）" },
  "reset.mismatch": { ko: "두 비밀번호가 달라요.", en: "Passwords don't match.", ja: "パスワードが一致しません。" },
  "reset.submit": { ko: "비밀번호 바꾸기", en: "Change password", ja: "パスワードを変更" },
  "reset.saving": { ko: "바꾸는 중...", en: "Saving...", ja: "変更中..." },
  "reset.toLogin": { ko: "로그인하러 가기", en: "Go to login", ja: "ログインへ" },
  "reset.again": { ko: "비밀번호 찾기 다시 하기", en: "Request a new link", ja: "もう一度再設定する" },
  "mail.subject": {
    ko: "[오늘 저녁 뭐 먹지] 비밀번호 재설정",
    en: "[What Should I Eat?] Reset your password",
    ja: "【今日なに食べる？】パスワードの再設定",
  },
  "mail.hello": { ko: "{name}님, 안녕하세요.", en: "Hi {name},", ja: "{name}さん、こんにちは。" },
  "mail.body": {
    ko: "아래 버튼을 눌러 {min}분 안에 새 비밀번호를 정해 주세요.",
    en: "Click the button below within {min} minutes to set a new password.",
    ja: "{min}分以内に下のボタンから新しいパスワードを設定してください。",
  },
  "mail.button": { ko: "새 비밀번호 정하기", en: "Set new password", ja: "新しいパスワードを設定" },
  "mail.ignore": {
    ko: "직접 요청하지 않았다면 이 메일은 무시하셔도 돼요. 비밀번호는 그대로예요.",
    en: "If you didn't request this, you can ignore this email. Your password won't change.",
    ja: "心当たりがない場合はこのメールを無視してください。パスワードは変わりません。",
  },

  /* 내 정보 (이메일 등록) */
  "acct.open": { ko: "내 정보", en: "Account", ja: "アカウント" },
  "acct.title": { ko: "👤 내 정보", en: "👤 Account", ja: "👤 アカウント" },
  "acct.current": { ko: "등록된 이메일", en: "Registered email", ja: "登録済みメール" },
  "acct.none": { ko: "아직 없어요", en: "None yet", ja: "未登録" },
  "acct.newEmail": { ko: "새 이메일", en: "New email", ja: "新しいメールアドレス" },
  "acct.password": { ko: "지금 비밀번호", en: "Current password", ja: "現在のパスワード" },
  "acct.save": { ko: "이메일 저장", en: "Save email", ja: "メールを保存" },
  "acct.saving": { ko: "저장 중...", en: "Saving...", ja: "保存中..." },
  "acct.nudge": {
    ko: "이메일을 등록해야 비밀번호를 잊었을 때 찾을 수 있어요.",
    en: "Add an email so you can recover your password.",
    ja: "メールを登録すると、パスワードを忘れても再設定できます。",
  },
  "acct.nudgeButton": { ko: "등록하기", en: "Add email", ja: "登録する" },

  /* 인증 대기 */
  "mission.pending": { ko: "📸 인증 대기 중", en: "📸 Waiting for your photo", ja: "📸 認証待ち" },
  "mission.pendingText": {
    ko: "먹었으면 인증샷을 올려주세요. 인증하거나 넘겨야 다음 룰렛을 돌릴 수 있어요.",
    en: "Ate it? Post a photo. You need to post or skip before your next spin.",
    ja: "食べたら証拠写真を投稿してください。投稿するかスキップすると次のルーレットを回せます。",
  },
  "mission.proof": { ko: "📸 먹고 인증하기", en: "📸 I ate it — post a photo", ja: "📸 食べたので認証する" },
  "mission.skip": { ko: "안 먹었어요 (넘기기)", en: "Didn't eat it (skip)", ja: "食べなかった（スキップ）" },
  "mission.skipConfirm": {
    ko: "‘{food}’ 인증을 넘길까요?",
    en: "Skip the photo for “{food}”?",
    ja: "「{food}」の認証をスキップしますか？",
  },
  "mission.skipSpin": {
    ko: "🔄 이 메뉴 넘기고 다시 돌리기",
    en: "🔄 Skip this dish and spin again",
    ja: "🔄 このメニューをスキップして回し直す",
  },
  "dop.skipSpin": { ko: "넘기고 다시 돌려!!! 🔥", en: "SKIP & SPIN AGAIN!!! 🔥", ja: "スキップして回せ！！！🔥" },
  "dop.board": { ko: "📸 인증 게시판 보기", en: "📸 See the photo board", ja: "📸 認証掲示板を見る" },
  "err.pending": {
    ko: "인증 대기 중인 음식이 있어요. 인증하거나 넘긴 뒤에 돌려주세요.",
    en: "You have a dish waiting for a photo. Post or skip it first.",
    ja: "認証待ちの料理があります。認証するかスキップしてから回してください。",
  },

  /* 인증샷 올리기 */
  "proof.title": { ko: "📸 인증샷 올리기", en: "📸 Post your food photo", ja: "📸 証拠写真を投稿" },
  "proof.food": { ko: "룰렛이 고른 음식", en: "The roulette picked", ja: "ルーレットが選んだ料理" },
  "proof.photo": { ko: "사진", en: "Photo", ja: "写真" },
  "proof.store": { ko: "가게 이름", en: "Restaurant name", ja: "お店の名前" },
  "proof.storePlaceholder": { ko: "예) 원조할매국밥", en: "e.g. Grandma's Gukbap", ja: "例）元祖おばあちゃんクッパ" },
  "proof.region": { ko: "지역", en: "Region", ja: "地域" },
  "proof.regionPick": { ko: "지역을 골라주세요", en: "Choose a region", ja: "地域を選んでください" },
  "proof.regionFixed": {
    ko: "도파민 모드가 고른 지역이에요.",
    en: "Chosen by dopamine mode.",
    ja: "ドーパミンモードが選んだ地域です。",
  },
  "proof.rating": { ko: "별점", en: "Rating", ja: "評価" },
  "proof.stars": { ko: "{n}점", en: "{n} stars", ja: "{n}点" },
  "proof.content": { ko: "후기", en: "Review", ja: "レビュー" },
  "proof.contentPlaceholder": {
    ko: "맛, 양, 분위기… 다른 사람에게 알려주고 싶은 걸 적어주세요.",
    en: "Taste, portions, vibe… tell everyone what it was like.",
    ja: "味、量、雰囲気…みんなに伝えたいことを書いてください。",
  },
  "proof.submit": { ko: "인증하고 게시판에 올리기", en: "Post to the board", ja: "認証して掲示板に投稿" },
  "proof.submitting": { ko: "올리는 중...", en: "Posting...", ja: "投稿中..." },
  "proof.later": { ko: "나중에 할게요", en: "Later", ja: "あとで" },
  "proof.done": { ko: "인증 완료! 🎉", en: "Verified! 🎉", ja: "認証完了！🎉" },
  "proof.doneText": {
    ko: "게시판에 올라갔어요. 이제 다음 룰렛을 돌릴 수 있어요.",
    en: "It's on the board. You can spin again now.",
    ja: "掲示板に投稿されました。次のルーレットを回せます。",
  },
  "proof.view": { ko: "게시판에서 보기", en: "View on the board", ja: "掲示板で見る" },
  "err.store": {
    ko: "가게 이름을 1~40자로 적어주세요.",
    en: "Restaurant name must be 1–40 characters.",
    ja: "お店の名前は1〜40文字で入力してください。",
  },
  "err.region": { ko: "지역을 골라주세요.", en: "Please choose a region.", ja: "地域を選んでください。" },
  "err.rating": { ko: "별점을 골라주세요.", en: "Please choose a rating.", ja: "評価を選んでください。" },
  "err.content": {
    ko: "후기를 1~500자로 적어주세요.",
    en: "Review must be 1–500 characters.",
    ja: "レビューは1〜500文字で入力してください。",
  },
  "err.photo": {
    ko: "사진을 올리지 못했어요. 다른 사진으로 다시 시도해 주세요.",
    en: "Couldn't upload the photo. Please try another one.",
    ja: "写真をアップロードできませんでした。別の写真でお試しください。",
  },
  "err.needPhoto": { ko: "사진을 올려주세요.", en: "Please add a photo.", ja: "写真を追加してください。" },
  "err.missionGone": {
    ko: "이미 인증했거나 넘긴 음식이에요.",
    en: "This dish was already posted or skipped.",
    ja: "この料理はすでに認証済みかスキップされています。",
  },

  /* 인증 게시판 */
  "board.title": { ko: "📸 인증 게시판", en: "📸 Food Photo Board", ja: "📸 認証掲示板" },
  "board.desc": {
    ko: "룰렛이 골라준 음식, 다들 어디서 먹었을까? 맛집을 공유해요.",
    en: "Where did everyone eat what the roulette picked? Share your favorite spots.",
    ja: "ルーレットが選んだ料理、みんなはどこで食べた？おいしいお店をシェアしよう。",
  },
  "board.open": { ko: "📸 인증 게시판", en: "📸 Photo board", ja: "📸 認証掲示板" },
  "board.home": { ko: "← 룰렛으로", en: "← Roulette", ja: "← ルーレットへ" },
  "board.list": { ko: "← 목록으로", en: "← Back to list", ja: "← 一覧へ" },
  "board.searchPlaceholder": { ko: "음식, 가게, 지역 검색", en: "Search dish, place, region", ja: "料理・お店・地域で検索" },
  "board.search": { ko: "검색", en: "Search", ja: "検索" },
  "board.results": { ko: "‘{q}’ 검색 결과", en: "Results for “{q}”", ja: "「{q}」の検索結果" },
  "board.all": { ko: "전체 보기", en: "Show all", ja: "すべて表示" },
  "board.empty": {
    ko: "아직 인증샷이 없어요. 룰렛을 돌리고 첫 인증을 남겨보세요!",
    en: "No photos yet. Spin the roulette and be the first!",
    ja: "まだ写真がありません。ルーレットを回して最初の認証をしよう！",
  },
  "board.noResult": { ko: "검색 결과가 없어요.", en: "No results.", ja: "検索結果がありません。" },
  "board.prev": { ko: "← 이전", en: "← Newer", ja: "← 前へ" },
  "board.next": { ko: "다음 →", en: "Older →", ja: "次へ →" },
  "board.likes": { ko: "좋아요 {n}개", en: "{n} likes", ja: "いいね{n}件" },
  "board.comments": { ko: "댓글 {n}개", en: "{n} comments", ja: "コメント{n}件" },
  "board.rating": { ko: "별점 {n}점", en: "Rated {n} of 5", ja: "評価{n}点" },
  "board.dopamine": { ko: "🔥 도파민", en: "🔥 Dopamine", ja: "🔥 ドーパミン" },
  "board.photoAlt": { ko: "{food} 인증샷", en: "Photo of {food}", ja: "{food}の写真" },
  "board.map": { ko: "🗺️ 지도에서 이 가게 찾기", en: "🗺️ Find this place on the map", ja: "🗺️ 地図でこのお店を探す" },
  "board.like": { ko: "좋아요", en: "Like", ja: "いいね" },
  "board.commentsTitle": { ko: "💬 댓글 {n}", en: "💬 Comments ({n})", ja: "💬 コメント（{n}）" },
  "board.noComments": { ko: "첫 댓글을 남겨보세요.", en: "Be the first to comment.", ja: "最初のコメントを書こう。" },
  "board.commentPlaceholder": { ko: "댓글을 남겨주세요", en: "Write a comment", ja: "コメントを書く" },
  "board.commentSend": { ko: "등록", en: "Post", ja: "投稿" },
  "board.loginToComment": {
    ko: "로그인하면 좋아요와 댓글을 남길 수 있어요.",
    en: "Log in to like and comment.",
    ja: "ログインするといいねやコメントができます。",
  },
  "board.delete": { ko: "삭제", en: "Delete", ja: "削除" },
  "board.deleteConfirm": {
    ko: "이 글을 지울까요? 되돌릴 수 없어요.",
    en: "Delete this post? This can't be undone.",
    ja: "この投稿を削除しますか？元に戻せません。",
  },
  "board.commentDeleteConfirm": { ko: "댓글을 지울까요?", en: "Delete this comment?", ja: "コメントを削除しますか？" },
  "board.report": { ko: "🚨 신고", en: "🚨 Report", ja: "🚨 通報" },
  "board.reportConfirm": {
    ko: "이 글을 신고할까요? 여러 명이 신고하면 글이 숨겨지고 관리자가 확인해요.",
    en: "Report this post? Posts reported by several people are hidden for review.",
    ja: "この投稿を通報しますか？複数人が通報すると非表示になり、管理者が確認します。",
  },
  "board.hidden": {
    ko: "신고가 쌓여 숨겨진 글이에요. 글쓴이와 관리자만 볼 수 있어요.",
    en: "This post is hidden after reports. Only the author and admins can see it.",
    ja: "通報により非表示になった投稿です。投稿者と管理者だけが見られます。",
  },
  "err.needLogin": { ko: "로그인하면 쓸 수 있어요.", en: "Please log in first.", ja: "ログインしてください。" },
  "err.postGone": { ko: "없거나 숨겨진 글이에요.", en: "This post is gone or hidden.", ja: "存在しないか非表示の投稿です。" },
  "err.comment": {
    ko: "댓글은 1~300자로 적어주세요.",
    en: "Comments must be 1–300 characters.",
    ja: "コメントは1〜300文字で入力してください。",
  },
  "err.reportOwn": { ko: "내 글은 신고할 수 없어요.", en: "You can't report your own post.", ja: "自分の投稿は通報できません。" },
  "err.reportDup": { ko: "이미 신고한 글이에요.", en: "You've already reported this.", ja: "すでに通報済みです。" },
  "ok.reported": {
    ko: "신고했어요. 관리자가 확인할게요.",
    en: "Reported. An admin will take a look.",
    ja: "通報しました。管理者が確認します。",
  },
  "foot.board": { ko: "📸 인증 게시판", en: "📸 Photo board", ja: "📸 認証掲示板" },
  /* 데이트 메뉴가 나오면 누가 계산할지 정하기 */
  "who.title": { ko: "누가 쏠까?", en: "Who's paying?", ja: "誰がおごる？" },
  "who.man": { ko: "남자", en: "Him", ja: "男性" },
  "who.woman": { ko: "여자", en: "Her", ja: "女性" },
  "who.dutch": { ko: "더치페이", en: "Split it", ja: "割り勘" },
  "who.spin": { ko: "누가 쏠지 정하기", en: "Decide who pays", ja: "誰がおごるか決める" },
  "who.again": { ko: "다시 정하기", en: "Try again", ja: "もう一度" },
  "who.rolling": { ko: "두근두근...", en: "Drumroll...", ja: "ドキドキ..." },
  "who.manPays": { ko: "오늘은 남자가 쏜다! 🎉", en: "He's paying tonight! 🎉", ja: "今日は男性のおごり！🎉" },
  "who.womanPays": { ko: "오늘은 여자가 쏜다! 🎉", en: "She's paying tonight! 🎉", ja: "今日は女性のおごり！🎉" },
  "who.dutchPays": { ko: "사이좋게 더치페이! 🤝", en: "Split it fair and square! 🤝", ja: "仲良く割り勘！🤝" },
  "foot.class": { ko: "2026 웹페이지 만들기 수업", en: "2026 Web Page Making Class", ja: "2026 ウェブページ制作の授業" },

  /* 누구나 볼 수 있는 읽을거리 페이지 */
  "page.guide": { ko: "📖 음식 가이드", en: "📖 Food guides", ja: "📖 フードガイド" },
  "page.guideDesc": {
    ko: "메뉴 고르는 요령부터 지역 음식 이야기까지, 저녁 고민에 도움이 되는 글을 모았어요.",
    en: "Tips for choosing a meal and stories about Korean food. (Articles are in Korean.)",
    ja: "メニュー選びのコツから地域の料理まで。（記事は韓国語です）",
  },
  "page.menus": { ko: "🍽️ 메뉴 도감", en: "🍽️ Menu list", ja: "🍽️ メニュー図鑑" },
  "page.menusDesc": {
    ko: "룰렛에 들어 있는 메뉴 {n}가지를 종류별로 모았어요. 가격은 1인 기준 예상 금액이에요.",
    en: "All {n} menus in the roulette, by type. Prices are per-person estimates.",
    ja: "ルーレットに入っている{n}種類のメニューをジャンル別にまとめました。価格は1人あたりの目安です。",
  },
  "page.regions": { ko: "🗺️ 지역 대표 음식", en: "🗺️ Regional foods", ja: "🗺️ 地域の名物料理" },
  "page.regionsDesc": {
    ko: "도파민 모드에 나오는 전국 {n}개 시·도의 대표 음식이에요. 이름을 누르면 지도에서 가게를 찾아요.",
    en: "Signature foods of Korea's {n} regions used in Dopamine mode. Tap a name to search the map.",
    ja: "ドーパミンモードに登場する全国{n}地域の名物料理です。名前を押すと地図で探せます。",
  },
  "page.about": { ko: "사이트 소개", en: "About", ja: "サイト紹介" },
  "page.contact": { ko: "문의하기", en: "Contact", ja: "お問い合わせ" },
  "page.privacy": { ko: "개인정보처리방침", en: "Privacy policy", ja: "プライバシーポリシー" },
  "page.terms": { ko: "이용약관", en: "Terms of use", ja: "利用規約" },
  "page.koOnly": {
    ko: "",
    en: "This page is available in Korean only.",
    ja: "このページは韓国語のみです。",
  },
  "page.readMore": { ko: "읽어보기 →", en: "Read →", ja: "読む →" },
  "page.allGuides": { ko: "← 가이드 목록", en: "← All guides", ja: "← ガイド一覧" },
  "page.otherGuides": { ko: "다른 글", en: "More guides", ja: "ほかの記事" },
  "page.tryRoulette": { ko: "🎡 룰렛 돌리러 가기", en: "🎡 Try the roulette", ja: "🎡 ルーレットを回す" },
  "page.situations": { ko: "어울리는 상황", en: "Good for", ja: "おすすめの場面" },
  "home.exploreTitle": { ko: "둘러보기", en: "Explore", ja: "見てみる" },
  "home.about": {
    ko: "'오늘 저녁 뭐 먹지'는 가격대와 상황을 고르면 오늘 저녁 메뉴를 룰렛이 대신 골라 주는 사이트예요. 로그인하지 않아도 도파민 룰렛을 돌려 보고, 음식 가이드와 인증 게시판을 구경할 수 있어요.",
    en: "Pick a budget and situation, and the roulette chooses tonight's meal for you. Without logging in you can spin the Dopamine roulette and browse the guides and photo board.",
    ja: "予算と場面を選ぶと、今日の夕食をルーレットが代わりに選んでくれるサイトです。ログインしなくてもドーパミンルーレットを回したり、ガイドや掲示板を見たりできます。",
  },
  "home.guidesOpen": { ko: "음식 가이드 펼치기 ▾", en: "Show food guides ▾", ja: "フードガイドを開く ▾" },
  "home.guidesClose": { ko: "숨기기 ▴", en: "Hide ▴", ja: "閉じる ▴" },
  "home.recentMore": { ko: "전체 보기 →", en: "See all →", ja: "すべて見る →" },
  "home.dopTitle": {
    ko: "🔥 로그인 없이 바로! 도파민 룰렛",
    en: "🔥 No login needed! Dopamine roulette",
    ja: "🔥 ログイン不要！ドーパミンルーレット",
  },
  "dop.guestProof": {
    ko: "📸 로그인하고 인증샷 올리기",
    en: "📸 Log in to post a proof photo",
    ja: "📸 ログインして証拠写真を投稿",
  },
  "dop.guestNote": {
    ko: "손님으로 돌린 결과는 저장되지 않아요.",
    en: "Results aren't saved when you're not logged in.",
    ja: "ログインしていない結果は保存されません。",
  },
} satisfies Record<string, L10n>;

export type MessageKey = keyof typeof MESSAGES;

export function translate(lang: Lang, key: MessageKey, vars?: Record<string, string | number>) {
  let text: string = MESSAGES[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}
