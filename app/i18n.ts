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
    ko: "그 사이에 누군가 같은 아이디나 닉네임을 가져갔어요. 다시 확인해 주세요.",
    en: "Someone just took that username or nickname. Please check again.",
    ja: "そのIDかニックネームが先に使われてしまいました。もう一度確認してください。",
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
    ko: "결제는 테스트용 모의 결제라 실제로 돈이 나가지 않아요. 가격은 1인 기준 예상 금액이에요.",
    en: "Payments are simulated for testing; you will not be charged. Prices are per-person estimates.",
    ja: "決済はテスト用の模擬決済で、実際には請求されません。価格は1人あたりの目安です。",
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
  "dop.proofTitle": { ko: "📸 인증샷 타임!", en: "📸 Proof photo time!", ja: "📸 証拠写真タイム！" },
  "dop.proofAsk": { ko: ", 먹었으면 증거를 보여줘!", en: " — ate it? Show me the proof!", ja: "、食べたなら証拠を見せて！" },
  "dop.photoAlt": { ko: "내가 먹은 음식 인증샷", en: "Proof photo of my meal", ja: "食べた料理の証拠写真" },
  "dop.done": { ko: "인증 완료!", en: "VERIFIED!", ja: "認証完了！" },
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
  "dop.noSpace": {
    ko: "저장 공간이 부족해서 인증샷을 저장하지 못했어요.",
    en: "Not enough storage to save your proof photo.",
    ja: "保存容量が足りず、証拠写真を保存できませんでした。",
  },
  "dop.repick": { ko: "다시 고르기", en: "Choose again", ja: "選び直す" },
  "dop.submit": { ko: "인증 완료하기 🔥", en: "Verify 🔥", ja: "認証する 🔥" },
  "dop.home": { ko: "처음으로", en: "Home", ja: "最初へ" },
  "dop.homeBack": { ko: "← 처음으로", en: "← Home", ja: "← 最初へ" },
  "dop.more": { ko: "한 번 더 도파민 🔥", en: "More dopamine 🔥", ja: "もう一回ドーパミン 🔥" },
  "dop.backToWheel": { ko: "← 룰렛으로 돌아가기", en: "← Back to roulette", ja: "← ルーレットに戻る" },
  "dop.records": { ko: "🏆 나의 도파민 인증 기록", en: "🏆 My dopamine proofs", ja: "🏆 わたしのドーパミン認証記録" },
  "dop.proofImgAlt": { ko: "{region} {food} 인증샷", en: "Proof: {food} in {region}", ja: "{region}の{food}の証拠写真" },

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
} satisfies Record<string, L10n>;

export type MessageKey = keyof typeof MESSAGES;

export function translate(lang: Lang, key: MessageKey, vars?: Record<string, string | number>) {
  let text: string = MESSAGES[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}
