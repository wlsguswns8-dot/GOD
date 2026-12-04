/*
 * 화면에 나오는 문구를 한국어·영어·일본어·중국어(간체)로 모아 둔다.
 * 메뉴 이름은 menus.ts(중국어는 menus-zh.ts), 지역 이름은 regions.ts 에 있다.
 */

export type Lang = "ko" | "en" | "ja" | "zh";
export type L10n = Record<Lang, string>;

export const LANGS: { id: Lang; label: string }[] = [
  { id: "ko", label: "한국어" },
  { id: "en", label: "English" },
  { id: "ja", label: "日本語" },
  { id: "zh", label: "中文" },
];

export const LANG_COOKIE = "lang";

export function isLang(v: unknown): v is Lang {
  return v === "ko" || v === "en" || v === "ja" || v === "zh";
}

/** 쿠키에 고른 언어가 없으면 브라우저 언어(Accept-Language)를 보고 정한다. 넷 다 아니면 영어. */
export function detectLang(cookie: string | undefined, acceptLanguage: string | null): Lang {
  if (isLang(cookie)) return cookie;
  if (!acceptLanguage) return "ko";
  for (const part of acceptLanguage.split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLang(code)) return code;
  }
  return "en";
}

export const HTML_LANG: Record<Lang, string> = { ko: "ko", en: "en", ja: "ja", zh: "zh-CN" };
export const DATE_LOCALE: Record<Lang, string> = { ko: "ko-KR", en: "en-US", ja: "ja-JP", zh: "zh-CN" };

const MESSAGES = {
  "site.name": { ko: "랜덤 맛 여행", en: "Random Food Trip", ja: "ランダムグルメ旅", zh: "随机美食之旅" },
  /* 검색 결과에 보이는 제목. 검색이 많이 들어오는 옛 이름 '오늘 저녁 뭐 먹지'를 새 이름 뒤에 같이 둔다. */
  "site.seoTitle": {
    ko: "랜덤 맛 여행 | 오늘 저녁 뭐 먹지? 지역 맛집 룰렛",
    en: "Random Food Trip | What should I eat? Korean food roulette",
    ja: "ランダムグルメ旅 | 今日なに食べる？韓国グルメルーレット",
    zh: "随机美食之旅 | 今天吃什么？韩国美食轮盘",
  },
  "site.desc": {
    ko: "오늘 저녁 뭐 먹지 고민될 때, 룰렛이 고른 지역의 대표 음식을 먹고 인증하는 랜덤 맛 여행(옛 이름: 오늘 저녁 뭐 먹지). 내 근처부터 전국까지!",
    en: "A random food trip around Korea: the roulette picks a region and its local dish. Start near you or go nationwide.",
    ja: "ルーレットが選んだ地域の名物を食べに行くランダムグルメ旅。近場から全国まで！",
    zh: "轮盘选地区、选当地美食的随机美食之旅。从身边到全韩国！",
  },
  "korea.badge": {
    ko: "🇰🇷 룰렛이 정해 주는 국내 맛 여행 · 내 근처부터 전국까지",
    en: "🇰🇷 A roulette-picked food trip in South Korea, near you or nationwide",
    ja: "🇰🇷 ルーレットが決める韓国グルメ旅・近場から全国まで",
    zh: "🇰🇷 由轮盘决定的韩国美食之旅 · 从身边到全国",
  },
  "lang.label": { ko: "언어 선택", en: "Language", ja: "言語", zh: "语言" },
  "nav.home": { ko: "처음 화면으로", en: "Back to start", ja: "最初の画面へ", zh: "返回首页" },

  /* 로그인·회원가입 */
  "auth.intro": {
    ko: "로그인하면 내가 돌린 룰렛 기록이 저장돼요.",
    en: "Log in to save your roulette history.",
    ja: "ログインするとルーレットの記録が保存されます。",
    zh: "登录后可以保存你的轮盘记录。",
  },
  "auth.login": { ko: "로그인", en: "Log in", ja: "ログイン", zh: "登录" },
  "auth.signup": { ko: "회원가입", en: "Sign up", ja: "新規登録", zh: "注册" },
  "auth.admin": { ko: "🔐 관리자", en: "🔐 Admin", ja: "🔐 管理者", zh: "🔐 管理员" },
  "auth.adminLogin": { ko: "🔐 관리자 로그인", en: "🔐 Admin login", ja: "🔐 管理者ログイン", zh: "🔐 管理员登录" },
  "auth.signupDone": {
    ko: "회원가입이 완료됐어요! 로그인해 주세요.",
    en: "You're signed up! Please log in.",
    ja: "登録が完了しました！ログインしてください。",
    zh: "注册成功！请登录。",
  },
  "auth.id": { ko: "아이디", en: "Username", ja: "ID", zh: "账号" },
  "auth.password": { ko: "비밀번호", en: "Password", ja: "パスワード", zh: "密码" },
  "auth.nickname": { ko: "닉네임", en: "Nickname", ja: "ニックネーム", zh: "昵称" },
  "auth.checking": { ko: "확인 중...", en: "Checking...", ja: "確認中...", zh: "检查中..." },
  "auth.back": { ko: "← 처음으로", en: "← Back", ja: "← 最初に戻る", zh: "← 返回首页" },
  "auth.checkDup": { ko: "중복확인", en: "Check", ja: "重複確認", zh: "查重" },
  "auth.idPlaceholder": {
    ko: "영문 소문자·숫자·_ 4~20자",
    en: "4–20 lowercase letters, digits, _",
    ja: "英小文字・数字・_ で4〜20文字",
    zh: "小写英文字母、数字、_，4~20位",
  },
  "auth.nickPlaceholder": { ko: "2~12자", en: "2–12 characters", ja: "2〜12文字", zh: "2~12个字" },
  "auth.pwPlaceholder": { ko: "6자 이상", en: "At least 6 characters", ja: "6文字以上", zh: "至少6位" },
  "auth.pressCheck": { ko: "중복확인을 눌러주세요.", en: "Please check availability.", ja: "重複確認を押してください。", zh: "请点击查重。" },
  "auth.signingUp": { ko: "가입 중...", en: "Signing up...", ja: "登録中...", zh: "注册中..." },
  "auth.needChecks": {
    ko: "아이디와 닉네임 중복확인을 마치면 가입할 수 있어요.",
    en: "Check your username and nickname to sign up.",
    ja: "IDとニックネームの重複確認が済むと登録できます。",
    zh: "账号和昵称查重通过后即可注册。",
  },

  /* 입력 검사·서버 응답 */
  "err.username": {
    ko: "아이디는 영문 소문자, 숫자, _ 로 4~20자여야 해요.",
    en: "Username must be 4–20 lowercase letters, digits or _.",
    ja: "IDは英小文字・数字・_ で4〜20文字にしてください。",
    zh: "账号须为4~20位小写英文字母、数字或 _。",
  },
  "err.usernameReserved": {
    ko: "사용할 수 없는 아이디예요.",
    en: "This username isn't available.",
    ja: "このIDは使用できません。",
    zh: "该账号不可使用。",
  },
  "err.nicknameLength": {
    ko: "닉네임은 2~12자여야 해요.",
    en: "Nickname must be 2–12 characters.",
    ja: "ニックネームは2〜12文字にしてください。",
    zh: "昵称须为2~12个字。",
  },
  "err.nicknameSpace": {
    ko: "닉네임에는 띄어쓰기를 쓸 수 없어요.",
    en: "Nickname can't contain spaces.",
    ja: "ニックネームにスペースは使えません。",
    zh: "昵称不能包含空格。",
  },
  "err.password": {
    ko: "비밀번호는 6~64자여야 해요.",
    en: "Password must be 6–64 characters.",
    ja: "パスワードは6〜64文字にしてください。",
    zh: "密码须为6~64位。",
  },
  "err.server": {
    ko: "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
    en: "Something went wrong on the server. Please try again shortly.",
    ja: "サーバーで問題が発生しました。しばらくしてからもう一度お試しください。",
    zh: "服务器出了点问题，请稍后再试。",
  },
  "ok.username": { ko: "사용할 수 있는 아이디예요.", en: "This username is available.", ja: "このIDは使用できます。", zh: "该账号可以使用。" },
  "err.usernameTaken": {
    ko: "이미 사용 중인 아이디예요.",
    en: "This username is already taken.",
    ja: "このIDはすでに使われています。",
    zh: "该账号已被使用。",
  },
  "ok.nickname": { ko: "사용할 수 있는 닉네임이에요.", en: "This nickname is available.", ja: "このニックネームは使用できます。", zh: "该昵称可以使用。" },
  "err.nicknameTaken": {
    ko: "이미 사용 중인 닉네임이에요.",
    en: "This nickname is already taken.",
    ja: "このニックネームはすでに使われています。",
    zh: "该昵称已被使用。",
  },
  "err.race": {
    ko: "그 사이에 누군가 같은 아이디·닉네임·이메일로 가입했어요. 다시 확인해 주세요.",
    en: "Someone just took that username, nickname or email. Please check again.",
    ja: "そのID・ニックネーム・メールアドレスが先に使われてしまいました。もう一度確認してください。",
    zh: "刚刚有人抢先用了这个账号、昵称或邮箱，请重新确认。",
  },
  "err.login": {
    ko: "아이디 또는 비밀번호가 맞지 않아요.",
    en: "Incorrect username or password.",
    ja: "IDまたはパスワードが違います。",
    zh: "账号或密码不正确。",
  },
  "err.adminLogin": {
    ko: "관리자 아이디 또는 비밀번호가 맞지 않아요.",
    en: "Incorrect admin username or password.",
    ja: "管理者IDまたはパスワードが違います。",
    zh: "管理员账号或密码不正确。",
  },
  "err.adminNotSet": {
    ko: "관리자 비밀번호가 아직 설정되지 않았어요. 배포 설정의 ADMIN_PASSWORD_HASH 를 확인해 주세요.",
    en: "The admin password isn't set up yet. Check ADMIN_PASSWORD_HASH in the deployment settings.",
    ja: "管理者パスワードがまだ設定されていません。デプロイ設定の ADMIN_PASSWORD_HASH を確認してください。",
    zh: "尚未设置管理员密码。请检查部署设置中的 ADMIN_PASSWORD_HASH。",
  },
  "err.relogin": { ko: "다시 로그인해 주세요.", en: "Please log in again.", ja: "もう一度ログインしてください。", zh: "请重新登录。" },
  "err.noMenu": {
    ko: "조건에 맞는 메뉴가 없어요.",
    en: "No dishes match these options.",
    ja: "条件に合うメニューがありません。",
    zh: "没有符合条件的菜品。",
  },
  "err.soldOut": {
    ko: "오늘 무료 횟수를 다 썼어요. 인증샷을 올리면 +1회를 받을 수 있어요!",
    en: "You've used today's free spins. Post a proof photo to get +1 spin!",
    ja: "今日の無料回数を使い切りました。証拠写真を投稿すると+1回もらえます！",
    zh: "今天的免费次数已用完。上传打卡照片可获得+1次！",
  },
  "err.network": {
    ko: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.",
    en: "Couldn't reach the server. Please try again shortly.",
    ja: "サーバーに接続できませんでした。しばらくしてからお試しください。",
    zh: "无法连接服务器，请稍后再试。",
  },

  /* 룰렛 화면 */
  "app.hello": { ko: "👋 {name}님", en: "👋 Hi, {name}", ja: "👋 {name}さん", zh: "👋 {name}，你好" },
  "app.logout": { ko: "로그아웃", en: "Log out", ja: "ログアウト", zh: "退出登录" },
  "app.heading": {
    ko: "오늘도 수고한 당신을 위한 저녁 메뉴",
    en: "Can't decide what to eat? Let the roulette choose!",
    ja: "何を食べるか迷ったら、ルーレットにおまかせ！",
    zh: "辛苦一天了，今晚吃点什么？",
  },
  "app.steps": { ko: "진행 단계", en: "Progress", ja: "進行状況", zh: "进度" },
  "step.price": { ko: "가격대", en: "Budget", ja: "予算", zh: "预算" },
  "step.situation": { ko: "상황", en: "Occasion", ja: "シーン", zh: "场景" },
  "step.roulette": { ko: "룰렛", en: "Roulette", ja: "ルーレット", zh: "轮盘" },
  "app.pickPrice": { ko: "가격대를 골라주세요", en: "Choose your budget", ja: "予算を選んでください", zh: "请选择预算" },
  "app.perPerson": { ko: "1인 기준 예상 가격이에요.", en: "Estimated price per person.", ja: "1人あたりの目安価格です。", zh: "按人均估算的价格。" },
  "app.dopamine": { ko: "🔥 도파민 🔥", en: "🔥 DOPAMINE 🔥", ja: "🔥 ドーパミン 🔥", zh: "🔥 多巴胺 🔥" },
  "app.dopamineHint": {
    ko: "전국 랜덤 지역 + 음식, 먹고 인증까지!",
    en: "Random region + local food anywhere in Korea. Eat it and prove it!",
    ja: "全国ランダムな地域＋グルメ、食べて証拠写真まで！",
    zh: "韩国随机地区 + 当地美食，吃完还要打卡！",
  },
  "app.pickSituation": { ko: "언제, 누구와 먹나요?", en: "When and with whom?", ja: "いつ、誰と食べますか？", zh: "什么时候、和谁一起吃？" },
  "app.subTitle": { ko: "🍽️ 일반 메뉴 룰렛", en: "🍽️ Classic menu roulette", ja: "🍽️ 通常メニュールーレット", zh: "🍽️ 普通菜单轮盘" },
  "app.situationIs": {
    ko: "{emoji} {label} 메뉴",
    en: "{emoji} {label} dishes",
    ja: "{emoji} {label}のメニュー",
    zh: "{emoji} {label}菜单",
  },
  "app.reSituation": { ko: "← 상황 다시 고르기", en: "← Change occasion", ja: "← シーンを選び直す", zh: "← 重新选择场景" },
  "app.budget": { ko: "가격대: {range}", en: "Budget: {range}", ja: "予算：{range}", zh: "预算：{range}" },
  "app.menuCount": { ko: "메뉴 {n}개", en: "{n} dishes", ja: "メニュー{n}件", zh: "{n}道菜" },
  "app.rePrice": { ko: "← 가격대 다시 고르기", en: "← Change budget", ja: "← 予算を選び直す", zh: "← 重新选择预算" },
  "app.restart": { ko: "조건 다시 고르기", en: "Change options", ja: "条件を選び直す", zh: "重新选择条件" },
  "app.freeLeft": { ko: "무료 남은 횟수", en: "Free spins left", ja: "無料の残り回数", zh: "剩余免费次数" },
  "app.empty": {
    ko: "이 조건에 맞는 메뉴가 없어요. 카테고리나 가격대를 바꿔보세요.",
    en: "No dishes match. Try another category or budget.",
    ja: "条件に合うメニューがありません。カテゴリーや予算を変えてみてください。",
    zh: "没有符合条件的菜品，换个类别或预算试试吧。",
  },
  "app.estPrice": { ko: "예상 가격 약 {price}", en: "About {price}", ja: "目安価格 約{price}", zh: "预计约{price}" },
  "app.perPersonShort": { ko: "(1인 기준)", en: "(per person)", ja: "(1人あたり)", zh: "（人均）" },
  "app.showStaff": {
    ko: "",
    en: "In Korean — show this to the staff",
    ja: "韓国語表記（お店の人に見せてください）",
    zh: "韩文写法（可以给店员看）",
  },
  "app.findNearby": { ko: "근처 {name} 맛집 찾기", en: "Find {name} nearby", ja: "近くの{name}のお店を探す", zh: "查找附近的{name}餐厅" },
  "app.starveBonus": {
    ko: "🎁 보너스 룰렛 +{n}회!",
    en: "🎁 +{n} bonus spin!",
    ja: "🎁 ボーナスルーレット+{n}回！",
    zh: "🎁 奖励轮盘+{n}次！",
  },
  "app.zeroPrice": { ko: "예상 가격 0원", en: "Price: ₩0", ja: "目安価格 0ウォン", zh: "预计价格 0韩元" },
  "app.starveText": {
    ko: "오늘은 공복의 날… 대신 보너스 룰렛을 드려요.",
    en: "A day of fasting… here's a bonus spin instead.",
    ja: "今日は空腹の日…代わりにボーナスルーレットをどうぞ。",
    zh: "今天是空腹日……送你一次奖励轮盘。",
  },
  starve: { ko: "굶는다", en: "Go hungry", ja: "ごはん抜き", zh: "饿着吧" },
  "spin.go": { ko: "룰렛 돌리기", en: "Spin the roulette", ja: "ルーレットを回す", zh: "转动轮盘" },
  "spin.spinning": { ko: "두구두구두구...", en: "Drumroll...", ja: "ドゥルルルル...", zh: "咚咚咚咚..." },
  "spin.again": { ko: "한 번 더 돌리기", en: "Spin again", ja: "もう一度回す", zh: "再转一次" },
  "app.footnote1": {
    ko: "후보 메뉴 {count}개 · 하루 무료 {free}회 · 인증샷을 올리면 +1회 (하루 {max}번까지)",
    en: "{count} candidates · {free} free spins a day · +1 spin per proof photo (up to {max} a day)",
    ja: "候補{count}件・1日無料{free}回・証拠写真で+1回（1日{max}回まで）",
    zh: "候选菜品{count}道 · 每天免费{free}次 · 上传打卡照片+1次（每天最多{max}次）",
  },
  "app.footnote2": {
    ko: "무료 횟수는 매일 자정(한국시간)에 다시 채워져요 · 보너스는 그대로 남아요",
    en: "Free spins reset at midnight (Korea time) · Bonus spins carry over",
    ja: "無料回数は毎日0時（韓国時間）にリセット・ボーナスはそのまま残ります",
    zh: "免费次数每天午夜（韩国时间）重置 · 奖励次数会保留",
  },
  "app.footnote3": {
    ko: "굶는다 {pct}% 확률 · 당첨 시 보너스 룰렛 +{n}회",
    en: "{pct}% chance of “Go hungry” · wins +{n} bonus spin",
    ja: "「ごはん抜き」{pct}%の確率・当たるとボーナスルーレット+{n}回",
    zh: "“饿着吧”概率{pct}% · 抽中奖励轮盘+{n}次",
  },
  "app.history": { ko: "📜 내 룰렛 기록 보기", en: "📜 My roulette history", ja: "📜 ルーレットの記録", zh: "📜 查看我的轮盘记录" },
  "wheel.aria": { ko: "룰렛 후보: {list}", en: "Roulette options: {list}", ja: "ルーレットの候補：{list}", zh: "轮盘选项：{list}" },

  /* 결제 */

  /* 룰렛 기록 */
  "hist.title": { ko: "📜 내 룰렛 기록", en: "📜 My roulette history", ja: "📜 ルーレットの記録", zh: "📜 我的轮盘记录" },
  "hist.close": { ko: "닫기", en: "Close", ja: "閉じる", zh: "关闭" },
  "hist.total": { ko: "총 룰렛", en: "Total spins", ja: "合計", zh: "总次数" },
  "hist.times": { ko: "{n}회", en: "{n}", ja: "{n}回", zh: "{n}次" },
  "hist.starveCount": { ko: "굶는다 당첨", en: "Went hungry", ja: "ごはん抜き", zh: "抽中饿着吧" },
  "hist.sum": { ko: "예상 금액 합계", en: "Estimated total", ja: "目安金額の合計", zh: "预计金额合计" },
  "hist.empty": { ko: "아직 돌린 룰렛이 없어요.", en: "No spins yet.", ja: "まだルーレットを回していません。", zh: "还没有转过轮盘。" },
  "hist.bonus": { ko: "보너스 룰렛 +1회", en: "Won a bonus spin", ja: "ボーナスルーレット+1回", zh: "获得奖励轮盘+1次" },
  "hist.approx": { ko: "약 {price}", en: "~{price}", ja: "約{price}", zh: "约{price}" },
  "hist.clear": { ko: "기록 모두 지우기", en: "Clear history", ja: "記録をすべて削除", zh: "清空所有记录" },
  "hist.confirm": {
    ko: "룰렛 기록을 모두 지울까요?",
    en: "Clear all roulette history?",
    ja: "ルーレットの記録をすべて削除しますか？",
    zh: "要清空所有轮盘记录吗？",
  },

  /* 푸터 */
  "foot.tagline": {
    ko: "어디로 갈지는 룰렛이 정할게요. 지친 일상에 활력 한 스푼, 맛있게 다녀오세요.",
    en: "The roulette picks where to go. A spoonful of fun for your everyday. Enjoy the trip!",
    ja: "行き先はルーレットにおまかせ。毎日にひとさじの元気を。",
    zh: "去哪里交给轮盘。给疲惫的日常加一勺活力，吃得开心！",
  },
  "foot.maker": { ko: "만든 사람: {name}", en: "Made by {name}", ja: "制作：{name}", zh: "制作：{name}" },
  "foot.contact": { ko: "문의:", en: "Contact:", ja: "お問い合わせ：", zh: "联系方式：" },
  "foot.links": { ko: "사이트 링크", en: "Site links", ja: "サイトリンク", zh: "网站链接" },
  "foot.rss": { ko: "📡 RSS 구독", en: "📡 RSS feed", ja: "📡 RSS購読", zh: "📡 RSS订阅" },
  "foot.note": {
    ko: "메뉴 가격은 1인 기준 예상 금액이며, 실제 가격은 지역과 가게에 따라 달라요.",
    en: "Menu prices are per-person estimates and vary by area and restaurant.",
    ja: "メニューの価格は1人あたりの目安で、地域やお店によって異なります。",
    zh: "菜品价格为人均预估金额，实际价格因地区和店铺而异。",
  },

  /* 도파민 모드 */
  "dop.ready": { ko: "준비됐어?!!", en: "READY?!!", ja: "準備はいい？！！", zh: "准备好了吗？！！" },
  "dop.heart": {
    ko: "심장 터질 준비 됐지?! 🔥🔥🔥",
    en: "Is your heart ready to explode?! 🔥🔥🔥",
    ja: "心臓バクバクの準備はできた？！🔥🔥🔥",
    zh: "心脏准备好爆炸了吗？！🔥🔥🔥",
  },
  "dop.desc": {
    ko: "룰렛이 고른 지역, 룰렛이 고른 음식! 가까운 곳부터 가볍게 떠나서 먹고 인증까지. 기회는 하루 3번!",
    en: "The roulette picks the region and the food! Start somewhere close, eat it and prove it. You get 3 chances a day!",
    ja: "ルーレットが選んだ地域と料理！近場から気軽に出かけて、食べて証拠写真まで。チャンスは1日3回！",
    zh: "轮盘选地区、选美食！从附近轻松出发，吃完还要打卡。每天只有3次机会！",
  },
  "dop.go": { ko: "가자아아아!!! 🔥", en: "LET'S GOOO!!! 🔥", ja: "行くぞおおお！！！🔥", zh: "冲冲冲！！！🔥" },
  "dop.scared": { ko: "← 무서워요, 돌아갈래요", en: "← Too scary, take me back", ja: "← 怖いので戻ります", zh: "← 好可怕，我要回去" },
  "dop.wheelTitle": {
    ko: "🧭 랜덤 맛 여행 룰렛",
    en: "🧭 Random Food Trip Roulette",
    ja: "🧭 ランダムグルメ旅ルーレット",
    zh: "🧭 随机美食之旅轮盘",
  },
  "dop.wheelSub": {
    ko: "17개 시·도 중 오늘의 목적지는?!",
    en: "Which of Korea's 17 regions is today's destination?!",
    ja: "17の市・道から今日の目的地は？！",
    zh: "17个市·道中，今天的目的地是？！",
  },
  "dop.region": { ko: "오늘의 지역", en: "Today's region", ja: "今日の地域", zh: "今日地区" },
  "dop.mustEat": { ko: "먹어야 할 음식", en: "You must eat", ja: "食べるべき料理", zh: "必吃美食" },
  "dop.find": {
    ko: "{region} {food} 맛집 찾기",
    en: "Find {food} in {region}",
    ja: "{region}の{food}のお店を探す",
    zh: "查找{region}的{food}餐厅",
  },
  "dop.aboutFood": { ko: "어떤 음식인지 알아보기", en: "What is this dish?", ja: "どんな料理か見る", zh: "了解这道菜" },
  "dop.picking": { ko: "음식 고르는 중... 🥁", en: "Picking your food... 🥁", ja: "料理を選んでいます... 🥁", zh: "正在挑选美食... 🥁" },
  "dop.toProof": {
    ko: "📸 먹고 인증샷 찍으러 가기",
    en: "📸 Eat it & take a proof photo",
    ja: "📸 食べて証拠写真を撮る",
    zh: "📸 吃完去拍打卡照",
  },
  "dop.spin": { ko: "돌려!!! 🔥", en: "SPIN IT!!! 🔥", ja: "回せ！！！🔥", zh: "转起来！！！🔥" },
  "dop.loadingPhoto": { ko: "사진 불러오는 중...", en: "Loading photo...", ja: "写真を読み込み中...", zh: "正在加载照片..." },
  "dop.pickPhoto": {
    ko: "사진 찍기 / 앨범에서 고르기",
    en: "Take a photo / Choose from album",
    ja: "写真を撮る / アルバムから選ぶ",
    zh: "拍照 / 从相册选择",
  },
  "dop.badPhoto": {
    ko: "이 사진은 열 수 없어요. JPG나 PNG 사진으로 다시 올려주세요.",
    en: "Can't open this photo. Please upload a JPG or PNG.",
    ja: "この写真は開けません。JPGかPNGで再度アップロードしてください。",
    zh: "无法打开这张照片，请重新上传JPG或PNG格式的照片。",
  },
  "dop.repick": { ko: "다시 고르기", en: "Choose again", ja: "選び直す", zh: "重新选择" },
  "dop.homeBack": { ko: "← 처음으로", en: "← Home", ja: "← 最初へ", zh: "← 返回首页" },
  "dop.more": {
    ko: "한 번 더 도파민 🔥 (남은 기회 {n})",
    en: "More dopamine 🔥 ({n} left)",
    ja: "もう一回ドーパミン 🔥（残り{n}回）",
    zh: "再来一次多巴胺 🔥（剩{n}次）",
  },
  "dop.skipSpinLeft": {
    ko: "넘기고 다시 돌려!!! 🔥 (남은 기회 {n})",
    en: "SKIP & SPIN AGAIN!!! 🔥 ({n} left)",
    ja: "スキップして回せ！！！🔥（残り{n}回）",
    zh: "跳过再转一次！！！🔥（剩{n}次）",
  },
  "dop.wheelSubNear": {
    ko: "내 근처 {n}곳 중 오늘의 목적지는?!",
    en: "Which of the {n} regions near you is today's destination?!",
    ja: "近くの{n}か所から今日の目的地は？！",
    zh: "附近{n}个地区中，今天的目的地是？！",
  },
  "dop.left": { ko: "오늘 남은 기회 {n}/{total}", en: "{n}/{total} chances left today", ja: "今日の残りチャンス {n}/{total}", zh: "今天剩余机会 {n}/{total}" },
  "dop.noLeft": { ko: "오늘 기회를 다 썼어요", en: "No chances left today", ja: "今日のチャンスは終了", zh: "今天的机会用完了" },
  "dop.noLeftHint": {
    ko: "내일 다시 3번! 오늘의 도파민은 계속 돌릴 수 있어요",
    en: "3 more tomorrow! Today's dopamine still works",
    ja: "明日また3回！今日のドーパミンは回せます",
    zh: "明天再给3次！今日多巴胺仍可转",
  },
  "dop.limitReached": {
    ko: "랜덤 맛 여행은 하루 {n}번까지예요. 뽑힌 곳에 도전해 보고 내일 다시 돌려 주세요!",
    en: "You can take {n} random trips a day. Take on today's pick and spin again tomorrow!",
    ja: "ランダムグルメ旅は1日{n}回までです。今日の結果に挑戦して、また明日回してください！",
    zh: "随机美食之旅每天最多{n}次。先挑战今天的结果，明天再来转吧！",
  },

  /* 내 위치 근처만 돌리기 */
  "near.title": { ko: "📍 어디까지 떠나볼까?", en: "📍 How far will you go?", ja: "📍 どこまで行く？", zh: "📍 想走多远？" },
  "near.all": { ko: "🇰🇷 전국", en: "🇰🇷 All Korea", ja: "🇰🇷 全国", zh: "🇰🇷 全国" },
  "near.km": { ko: "내 근처 {km}km", en: "Within {km}km", ja: "近く{km}km", zh: "附近{km}公里" },
  "near.locating": { ko: "내 위치 확인 중...", en: "Finding your location...", ja: "現在地を確認中...", zh: "正在获取位置..." },
  "near.denied": {
    ko: "위치를 알 수 없어서 전국으로 돌려요. 브라우저에서 위치 권한을 허용하면 근처만 돌릴 수 있어요.",
    en: "Couldn't get your location, so it's nationwide. Allow location access to spin nearby.",
    ja: "位置が分からないので全国で回します。位置情報を許可すると近くだけで回せます。",
    zh: "无法获取位置，将在全国范围内转。允许定位后可只转附近。",
  },
  "near.count": {
    ko: "내 위치에서 가까운 {n}곳 중에서 골라요. 위치는 저장하지 않아요.",
    en: "Picking from the {n} closest regions. Your location isn't saved.",
    ja: "現在地から近い{n}か所から選びます。位置情報は保存しません。",
    zh: "从离你最近的{n}个地区中选。不会保存你的位置。",
  },
  "near.hint": {
    ko: "멀리 가기 부담되면 '내 근처'를 골라 보세요.",
    en: "Too far? Pick a distance to stay close to home.",
    ja: "遠出が大変なら「近く」を選んでみて。",
    zh: "嫌太远？试试“附近”。",
  },

  /* AI 상담원 채팅창 */
  "chat.open": { ko: "상담원에게 물어보기", en: "Ask our assistant", ja: "アシスタントに質問する", zh: "咨询客服" },
  "chat.close": { ko: "상담 창 닫기", en: "Close chat", ja: "チャットを閉じる", zh: "关闭咨询窗口" },
  "chat.title": { ko: "포장마차 상담원", en: "Assistant", ja: "アシスタント", zh: "小摊客服" },
  "chat.subtitle": {
    ko: "사이트 사용법을 물어보거나 문의를 남기세요",
    en: "Ask how the site works or leave us a message",
    ja: "使い方の質問やお問い合わせはこちら",
    zh: "可以询问网站用法或给我们留言",
  },
  "chat.greeting": {
    ko: "어서 오세요! 룰렛 규칙이나 메뉴가 궁금하면 물어보세요. 운영자에게 남길 말이 있으면 문의도 받아 드려요.",
    en: "Welcome! Ask me about the roulette rules or menus. I can also pass a message to the site owner.",
    ja: "いらっしゃいませ！ルーレットのルールやメニューについて聞いてください。運営者へのお問い合わせも受け付けます。",
    zh: "欢迎光临！对轮盘规则或菜单有疑问尽管问。想给站长留言也可以交给我。",
  },
  "chat.placeholder": { ko: "메시지를 입력하세요", en: "Type a message", ja: "メッセージを入力", zh: "请输入消息" },
  "chat.send": { ko: "보내기", en: "Send", ja: "送信", zh: "发送" },
  "chat.thinking": { ko: "답을 쓰는 중...", en: "Writing a reply...", ja: "返信を作成中...", zh: "正在回复..." },
  "chat.suggest1": { ko: "이 사이트 뭐 하는 데야?", en: "What is this site?", ja: "このサイトは何？", zh: "这个网站是做什么的？" },
  "chat.suggest2": { ko: "문의 남길게요", en: "I'd like to leave a message", ja: "問い合わせしたいです", zh: "我想留言" },
  "chat.err.bad": {
    ko: "메시지를 다시 보내 주세요.",
    en: "Please send your message again.",
    ja: "メッセージをもう一度送ってください。",
    zh: "请重新发送消息。",
  },
  "chat.err.limit": {
    ko: "오늘 상담은 20번까지예요. 내일 다시 이용해 주세요.",
    en: "You've reached today's limit of 20 messages. Please come back tomorrow.",
    ja: "本日のご相談は20回までです。また明日ご利用ください。",
    zh: "今天最多可以咨询20次，请明天再来。",
  },
  "chat.err.closed": {
    ko: "오늘 상담원 이용이 많아 마감됐어요. 내일 다시 이용해 주세요.",
    en: "The assistant has reached today's capacity. Please come back tomorrow.",
    ja: "本日の相談受付は終了しました。また明日ご利用ください。",
    zh: "今天的咨询名额已满，请明天再来。",
  },
  "chat.err.busy": {
    ko: "상담이 몰려 있어요. 잠시 뒤에 다시 보내 주세요.",
    en: "The assistant is busy. Please try again in a moment.",
    ja: "混み合っています。少し待ってからもう一度送ってください。",
    zh: "咨询人数较多，请稍后再发送。",
  },
  "chat.err.server": {
    ko: "상담원이 지금 답할 수 없어요. 잠시 뒤에 다시 시도해 주세요.",
    en: "The assistant can't reply right now. Please try again later.",
    ja: "現在アシスタントが応答できません。しばらくしてからお試しください。",
    zh: "客服现在无法回复，请稍后再试。",
  },
  "chat.err.refusal": {
    ko: "이 질문에는 답할 수 없어요. 문의 남겨 주세요.",
    en: "I can't answer that. Please leave us a message.",
    ja: "その質問にはお答えできません。お問い合わせを残してください。",
    zh: "这个问题我无法回答，请给我们留言。",
  },
  "chat.err.empty": { ko: "잘 모르겠어요. 문의 남겨 주세요.", en: "I'm not sure. Please leave us a message.", ja: "よく分かりません。お問い合わせを残してください。", zh: "我不太清楚，请给我们留言。" },

  /* 이메일·비밀번호 찾기 */
  "auth.email": { ko: "이메일", en: "Email", ja: "メールアドレス", zh: "邮箱" },
  "auth.emailPlaceholder": {
    ko: "비밀번호를 잊었을 때 찾는 데 써요",
    en: "Used to recover your password",
    ja: "パスワードを忘れたときに使います",
    zh: "忘记密码时用于找回",
  },
  "auth.forgot": { ko: "비밀번호를 잊으셨나요?", en: "Forgot your password?", ja: "パスワードをお忘れですか？", zh: "忘记密码了？" },
  "auth.forgotTitle": { ko: "🔑 비밀번호 찾기", en: "🔑 Reset password", ja: "🔑 パスワード再設定", zh: "🔑 找回密码" },
  "auth.forgotDesc": {
    ko: "아이디나 가입한 이메일을 적어주세요. 비밀번호를 다시 정하는 링크를 메일로 보내드려요.",
    en: "Enter your username or email. We'll email you a link to set a new password.",
    ja: "IDか登録したメールアドレスを入力してください。パスワード再設定のリンクをメールでお送りします。",
    zh: "请输入账号或注册邮箱，我们会发送重设密码的链接到你的邮箱。",
  },
  "auth.identifier": { ko: "아이디 또는 이메일", en: "Username or email", ja: "IDまたはメールアドレス", zh: "账号或邮箱" },
  "auth.sendLink": { ko: "재설정 메일 보내기", en: "Send reset link", ja: "再設定メールを送る", zh: "发送重设邮件" },
  "auth.sending": { ko: "보내는 중...", en: "Sending...", ja: "送信中...", zh: "发送中..." },
  "err.email": {
    ko: "이메일 주소를 확인해 주세요.",
    en: "Please check your email address.",
    ja: "メールアドレスを確認してください。",
    zh: "请检查邮箱地址。",
  },
  "err.emailTaken": {
    ko: "이미 가입에 쓰인 이메일이에요.",
    en: "This email is already in use.",
    ja: "このメールアドレスはすでに使われています。",
    zh: "该邮箱已被注册。",
  },
  "err.resetIdentifier": {
    ko: "아이디나 이메일을 적어주세요.",
    en: "Please enter your username or email.",
    ja: "IDかメールアドレスを入力してください。",
    zh: "请输入账号或邮箱。",
  },
  "err.mailOff": {
    ko: "지금은 메일을 보낼 수 없어요. 상담원에게 문의를 남겨 주세요.",
    en: "We can't send email right now. Please leave a message with our assistant.",
    ja: "現在メールを送信できません。アシスタントにお問い合わせください。",
    zh: "现在无法发送邮件，请向客服留言。",
  },
  "err.resetExpired": {
    ko: "링크가 만료됐거나 이미 사용됐어요. 비밀번호 찾기를 다시 해 주세요.",
    en: "This link has expired or was already used. Please request a new one.",
    ja: "リンクの有効期限が切れているか、すでに使われています。もう一度お試しください。",
    zh: "链接已过期或已被使用，请重新找回密码。",
  },
  "err.wrongPassword": { ko: "비밀번호가 맞지 않아요.", en: "Incorrect password.", ja: "パスワードが違います。", zh: "密码不正确。" },
  "ok.resetSent": {
    ko: "가입된 계정이면 재설정 메일을 보냈어요. 메일함(스팸함도)을 확인해 주세요.",
    en: "If that account exists, we've sent a reset email. Check your inbox (and spam folder).",
    ja: "登録済みのアカウントなら再設定メールを送りました。受信トレイ（迷惑メールも）を確認してください。",
    zh: "如果该账号存在，我们已发送重设邮件。请查看收件箱（包括垃圾邮件）。",
  },
  "ok.reset": {
    ko: "비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요.",
    en: "Your password has been changed. Please log in with your new password.",
    ja: "パスワードを変更しました。新しいパスワードでログインしてください。",
    zh: "密码已修改，请用新密码登录。",
  },
  "ok.emailSaved": { ko: "이메일을 저장했어요.", en: "Email saved.", ja: "メールアドレスを保存しました。", zh: "邮箱已保存。" },
  "reset.title": { ko: "🔑 새 비밀번호 정하기", en: "🔑 Set a new password", ja: "🔑 新しいパスワードを設定", zh: "🔑 设置新密码" },
  "reset.new": { ko: "새 비밀번호", en: "New password", ja: "新しいパスワード", zh: "新密码" },
  "reset.confirm": { ko: "새 비밀번호 확인", en: "Confirm new password", ja: "新しいパスワード（確認）", zh: "确认新密码" },
  "reset.mismatch": { ko: "두 비밀번호가 달라요.", en: "Passwords don't match.", ja: "パスワードが一致しません。", zh: "两次输入的密码不一致。" },
  "reset.submit": { ko: "비밀번호 바꾸기", en: "Change password", ja: "パスワードを変更", zh: "修改密码" },
  "reset.saving": { ko: "바꾸는 중...", en: "Saving...", ja: "変更中...", zh: "修改中..." },
  "reset.toLogin": { ko: "로그인하러 가기", en: "Go to login", ja: "ログインへ", zh: "去登录" },
  "reset.again": { ko: "비밀번호 찾기 다시 하기", en: "Request a new link", ja: "もう一度再設定する", zh: "重新找回密码" },
  "mail.subject": {
    ko: "[랜덤 맛 여행] 비밀번호 재설정",
    en: "[Random Food Trip] Reset your password",
    ja: "【ランダムグルメ旅】パスワードの再設定",
    zh: "【随机美食之旅】重设密码",
  },
  "mail.hello": { ko: "{name}님, 안녕하세요.", en: "Hi {name},", ja: "{name}さん、こんにちは。", zh: "{name}，你好。" },
  "mail.body": {
    ko: "아래 버튼을 눌러 {min}분 안에 새 비밀번호를 정해 주세요.",
    en: "Click the button below within {min} minutes to set a new password.",
    ja: "{min}分以内に下のボタンから新しいパスワードを設定してください。",
    zh: "请在{min}分钟内点击下方按钮设置新密码。",
  },
  "mail.button": { ko: "새 비밀번호 정하기", en: "Set new password", ja: "新しいパスワードを設定", zh: "设置新密码" },
  "mail.ignore": {
    ko: "직접 요청하지 않았다면 이 메일은 무시하셔도 돼요. 비밀번호는 그대로예요.",
    en: "If you didn't request this, you can ignore this email. Your password won't change.",
    ja: "心当たりがない場合はこのメールを無視してください。パスワードは変わりません。",
    zh: "如果不是你本人申请，请忽略这封邮件，密码不会改变。",
  },

  /* 내 정보 (이메일 등록) */
  "acct.open": { ko: "내 정보", en: "Account", ja: "アカウント", zh: "我的信息" },
  "acct.title": { ko: "👤 내 정보", en: "👤 Account", ja: "👤 アカウント", zh: "👤 我的信息" },
  "acct.current": { ko: "등록된 이메일", en: "Registered email", ja: "登録済みメール", zh: "已绑定邮箱" },
  "acct.none": { ko: "아직 없어요", en: "None yet", ja: "未登録", zh: "暂无" },
  "acct.newEmail": { ko: "새 이메일", en: "New email", ja: "新しいメールアドレス", zh: "新邮箱" },
  "acct.password": { ko: "지금 비밀번호", en: "Current password", ja: "現在のパスワード", zh: "当前密码" },
  "acct.save": { ko: "이메일 저장", en: "Save email", ja: "メールを保存", zh: "保存邮箱" },
  "acct.saving": { ko: "저장 중...", en: "Saving...", ja: "保存中...", zh: "保存中..." },
  "acct.nudge": {
    ko: "이메일을 등록해야 비밀번호를 잊었을 때 찾을 수 있어요.",
    en: "Add an email so you can recover your password.",
    ja: "メールを登録すると、パスワードを忘れても再設定できます。",
    zh: "绑定邮箱后，忘记密码时才能找回。",
  },
  "acct.nudgeButton": { ko: "등록하기", en: "Add email", ja: "登録する", zh: "去绑定" },

  /* 인증 대기 */
  "mission.pending": { ko: "📸 인증 대기 중", en: "📸 Waiting for your photo", ja: "📸 認証待ち", zh: "📸 等待打卡" },
  "mission.pendingText": {
    ko: "먹었으면 인증샷을 올려주세요. 인증하거나 넘겨야 다음 룰렛을 돌릴 수 있어요.",
    en: "Ate it? Post a photo. You need to post or skip before your next spin.",
    ja: "食べたら証拠写真を投稿してください。投稿するかスキップすると次のルーレットを回せます。",
    zh: "吃完了就上传打卡照吧。打卡或跳过后才能转下一次轮盘。",
  },
  "mission.proof": { ko: "📸 먹고 인증하기", en: "📸 I ate it — post a photo", ja: "📸 食べたので認証する", zh: "📸 吃完去打卡" },
  "mission.skip": { ko: "안 먹었어요 (넘기기)", en: "Didn't eat it (skip)", ja: "食べなかった（スキップ）", zh: "没吃（跳过）" },
  "mission.skipConfirm": {
    ko: "‘{food}’ 인증을 넘길까요?",
    en: "Skip the photo for “{food}”?",
    ja: "「{food}」の認証をスキップしますか？",
    zh: "要跳过“{food}”的打卡吗？",
  },
  "mission.skipSpin": {
    ko: "🔄 이 메뉴 넘기고 다시 돌리기",
    en: "🔄 Skip this dish and spin again",
    ja: "🔄 このメニューをスキップして回し直す",
    zh: "🔄 跳过这道菜，重新转",
  },
  "dop.skipSpin": { ko: "넘기고 다시 돌려!!! 🔥", en: "SKIP & SPIN AGAIN!!! 🔥", ja: "スキップして回せ！！！🔥", zh: "跳过再转一次！！！🔥" },
  "dop.board": { ko: "📸 인증 게시판 보기", en: "📸 See the photo board", ja: "📸 認証掲示板を見る", zh: "📸 查看打卡墙" },
  "err.pending": {
    ko: "인증 대기 중인 음식이 있어요. 인증하거나 넘긴 뒤에 돌려주세요.",
    en: "You have a dish waiting for a photo. Post or skip it first.",
    ja: "認証待ちの料理があります。認証するかスキップしてから回してください。",
    zh: "还有等待打卡的美食，请打卡或跳过后再转。",
  },

  /* 인증샷 올리기 */
  "proof.title": { ko: "📸 인증샷 올리기", en: "📸 Post your food photo", ja: "📸 証拠写真を投稿", zh: "📸 上传打卡照" },
  "proof.food": { ko: "룰렛이 고른 음식", en: "The roulette picked", ja: "ルーレットが選んだ料理", zh: "轮盘选中的美食" },
  "proof.photo": { ko: "사진", en: "Photo", ja: "写真", zh: "照片" },
  "proof.store": { ko: "가게 이름", en: "Restaurant name", ja: "お店の名前", zh: "店名" },
  "proof.storePlaceholder": { ko: "예) 원조할매국밥", en: "e.g. Grandma's Gukbap", ja: "例）元祖おばあちゃんクッパ", zh: "例）元祖奶奶汤饭" },
  "proof.region": { ko: "지역", en: "Region", ja: "地域", zh: "地区" },
  "proof.regionPick": { ko: "지역을 골라주세요", en: "Choose a region", ja: "地域を選んでください", zh: "请选择地区" },
  "proof.regionFixed": {
    ko: "도파민 모드가 고른 지역이에요.",
    en: "Chosen by dopamine mode.",
    ja: "ドーパミンモードが選んだ地域です。",
    zh: "这是多巴胺模式选中的地区。",
  },
  "proof.rating": { ko: "별점", en: "Rating", ja: "評価", zh: "评分" },
  "proof.stars": { ko: "{n}점", en: "{n} stars", ja: "{n}点", zh: "{n}分" },
  "proof.content": { ko: "후기", en: "Review", ja: "レビュー", zh: "评价" },
  "proof.contentPlaceholder": {
    ko: "맛, 양, 분위기… 다른 사람에게 알려주고 싶은 걸 적어주세요.",
    en: "Taste, portions, vibe… tell everyone what it was like.",
    ja: "味、量、雰囲気…みんなに伝えたいことを書いてください。",
    zh: "味道、分量、氛围……写下你想分享给大家的感受吧。",
  },
  "proof.submit": { ko: "인증하고 게시판에 올리기", en: "Post to the board", ja: "認証して掲示板に投稿", zh: "打卡并发布到打卡墙" },
  "proof.submitting": { ko: "올리는 중...", en: "Posting...", ja: "投稿中...", zh: "发布中..." },
  "proof.later": { ko: "나중에 할게요", en: "Later", ja: "あとで", zh: "以后再说" },
  "proof.done": { ko: "인증 완료! 🎉", en: "Verified! 🎉", ja: "認証完了！🎉", zh: "打卡成功！🎉" },
  "proof.doneText": {
    ko: "게시판에 올라갔어요. 이제 다음 룰렛을 돌릴 수 있어요.",
    en: "It's on the board. You can spin again now.",
    ja: "掲示板に投稿されました。次のルーレットを回せます。",
    zh: "已发布到打卡墙，现在可以转下一次轮盘了。",
  },
  "proof.view": { ko: "게시판에서 보기", en: "View on the board", ja: "掲示板で見る", zh: "在打卡墙查看" },
  "err.store": {
    ko: "가게 이름을 1~40자로 적어주세요.",
    en: "Restaurant name must be 1–40 characters.",
    ja: "お店の名前は1〜40文字で入力してください。",
    zh: "店名请填写1~40个字。",
  },
  "err.region": { ko: "지역을 골라주세요.", en: "Please choose a region.", ja: "地域を選んでください。", zh: "请选择地区。" },
  "err.rating": { ko: "별점을 골라주세요.", en: "Please choose a rating.", ja: "評価を選んでください。", zh: "请选择评分。" },
  "err.content": {
    ko: "후기를 1~500자로 적어주세요.",
    en: "Review must be 1–500 characters.",
    ja: "レビューは1〜500文字で入力してください。",
    zh: "评价请填写1~500个字。",
  },
  "err.photo": {
    ko: "사진을 올리지 못했어요. 다른 사진으로 다시 시도해 주세요.",
    en: "Couldn't upload the photo. Please try another one.",
    ja: "写真をアップロードできませんでした。別の写真でお試しください。",
    zh: "照片上传失败，请换一张照片再试。",
  },
  "err.needPhoto": { ko: "사진을 올려주세요.", en: "Please add a photo.", ja: "写真を追加してください。", zh: "请上传照片。" },
  "err.missionGone": {
    ko: "이미 인증했거나 넘긴 음식이에요.",
    en: "This dish was already posted or skipped.",
    ja: "この料理はすでに認証済みかスキップされています。",
    zh: "这道菜已经打卡或跳过了。",
  },

  /* 인증 게시판 */
  "board.title": { ko: "📸 인증 게시판", en: "📸 Food Photo Board", ja: "📸 認証掲示板", zh: "📸 打卡墙" },
  "board.desc": {
    ko: "룰렛이 골라준 음식, 다들 어디서 먹었을까? 맛집을 공유해요.",
    en: "Where did everyone eat what the roulette picked? Share your favorite spots.",
    ja: "ルーレットが選んだ料理、みんなはどこで食べた？おいしいお店をシェアしよう。",
    zh: "轮盘选中的美食，大家都在哪儿吃的？一起分享好店吧。",
  },
  "board.open": { ko: "📸 인증 게시판", en: "📸 Photo board", ja: "📸 認証掲示板", zh: "📸 打卡墙" },
  "board.home": { ko: "← 룰렛으로", en: "← Roulette", ja: "← ルーレットへ", zh: "← 返回轮盘" },
  "board.list": { ko: "← 목록으로", en: "← Back to list", ja: "← 一覧へ", zh: "← 返回列表" },
  "board.searchPlaceholder": {
    ko: "음식, 가게, 지역 검색",
    en: "Search dish, place, region",
    ja: "料理・お店・地域で検索",
    zh: "搜索美食、店铺、地区",
  },
  "board.search": { ko: "검색", en: "Search", ja: "検索", zh: "搜索" },
  "board.results": { ko: "‘{q}’ 검색 결과", en: "Results for “{q}”", ja: "「{q}」の検索結果", zh: "“{q}”的搜索结果" },
  "board.all": { ko: "전체 보기", en: "Show all", ja: "すべて表示", zh: "查看全部" },
  "board.empty": {
    ko: "아직 인증샷이 없어요. 룰렛을 돌리고 첫 인증을 남겨보세요!",
    en: "No photos yet. Spin the roulette and be the first!",
    ja: "まだ写真がありません。ルーレットを回して最初の認証をしよう！",
    zh: "还没有打卡照。转动轮盘，来当第一个打卡的人吧！",
  },
  "board.noResult": { ko: "검색 결과가 없어요.", en: "No results.", ja: "検索結果がありません。", zh: "没有搜索结果。" },
  "board.prev": { ko: "← 이전", en: "← Newer", ja: "← 前へ", zh: "← 上一页" },
  "board.next": { ko: "다음 →", en: "Older →", ja: "次へ →", zh: "下一页 →" },
  "board.likes": { ko: "좋아요 {n}개", en: "{n} likes", ja: "いいね{n}件", zh: "{n}个赞" },
  "board.comments": { ko: "댓글 {n}개", en: "{n} comments", ja: "コメント{n}件", zh: "{n}条评论" },
  "board.rating": { ko: "별점 {n}점", en: "Rated {n} of 5", ja: "評価{n}点", zh: "评分{n}分" },
  "board.dopamine": { ko: "🔥 도파민", en: "🔥 Dopamine", ja: "🔥 ドーパミン", zh: "🔥 多巴胺" },
  "board.photoAlt": { ko: "{food} 인증샷", en: "Photo of {food}", ja: "{food}の写真", zh: "{food}打卡照" },
  "board.map": {
    ko: "🗺️ 지도에서 이 가게 찾기",
    en: "🗺️ Find this place on the map",
    ja: "🗺️ 地図でこのお店を探す",
    zh: "🗺️ 在地图上查找这家店",
  },
  "board.like": { ko: "좋아요", en: "Like", ja: "いいね", zh: "点赞" },
  "board.commentsTitle": { ko: "💬 댓글 {n}", en: "💬 Comments ({n})", ja: "💬 コメント（{n}）", zh: "💬 评论（{n}）" },
  "board.noComments": { ko: "첫 댓글을 남겨보세요.", en: "Be the first to comment.", ja: "最初のコメントを書こう。", zh: "来发表第一条评论吧。" },
  "board.commentPlaceholder": { ko: "댓글을 남겨주세요", en: "Write a comment", ja: "コメントを書く", zh: "写下你的评论" },
  "board.commentSend": { ko: "등록", en: "Post", ja: "投稿", zh: "发布" },
  "board.loginToComment": {
    ko: "로그인하면 좋아요와 댓글을 남길 수 있어요.",
    en: "Log in to like and comment.",
    ja: "ログインするといいねやコメントができます。",
    zh: "登录后可以点赞和评论。",
  },
  "board.delete": { ko: "삭제", en: "Delete", ja: "削除", zh: "删除" },
  "board.deleteConfirm": {
    ko: "이 글을 지울까요? 되돌릴 수 없어요.",
    en: "Delete this post? This can't be undone.",
    ja: "この投稿を削除しますか？元に戻せません。",
    zh: "要删除这条帖子吗？删除后无法恢复。",
  },
  "board.commentDeleteConfirm": { ko: "댓글을 지울까요?", en: "Delete this comment?", ja: "コメントを削除しますか？", zh: "要删除这条评论吗？" },
  "board.report": { ko: "🚨 신고", en: "🚨 Report", ja: "🚨 通報", zh: "🚨 举报" },
  "board.reportConfirm": {
    ko: "이 글을 신고할까요? 여러 명이 신고하면 글이 숨겨지고 관리자가 확인해요.",
    en: "Report this post? Posts reported by several people are hidden for review.",
    ja: "この投稿を通報しますか？複数人が通報すると非表示になり、管理者が確認します。",
    zh: "要举报这条帖子吗？被多人举报的帖子会被隐藏，由管理员审核。",
  },
  "board.hidden": {
    ko: "신고가 쌓여 숨겨진 글이에요. 글쓴이와 관리자만 볼 수 있어요.",
    en: "This post is hidden after reports. Only the author and admins can see it.",
    ja: "通報により非表示になった投稿です。投稿者と管理者だけが見られます。",
    zh: "该帖子因举报过多已被隐藏，仅作者和管理员可见。",
  },
  "err.needLogin": { ko: "로그인하면 쓸 수 있어요.", en: "Please log in first.", ja: "ログインしてください。", zh: "登录后才能使用。" },
  "err.postGone": { ko: "없거나 숨겨진 글이에요.", en: "This post is gone or hidden.", ja: "存在しないか非表示の投稿です。", zh: "帖子不存在或已被隐藏。" },
  "err.comment": {
    ko: "댓글은 1~300자로 적어주세요.",
    en: "Comments must be 1–300 characters.",
    ja: "コメントは1〜300文字で入力してください。",
    zh: "评论请填写1~300个字。",
  },
  "err.reportOwn": {
    ko: "내 글은 신고할 수 없어요.",
    en: "You can't report your own post.",
    ja: "自分の投稿は通報できません。",
    zh: "不能举报自己的帖子。",
  },
  "err.reportDup": { ko: "이미 신고한 글이에요.", en: "You've already reported this.", ja: "すでに通報済みです。", zh: "你已经举报过了。" },
  "ok.reported": {
    ko: "신고했어요. 관리자가 확인할게요.",
    en: "Reported. An admin will take a look.",
    ja: "通報しました。管理者が確認します。",
    zh: "已举报，管理员会进行审核。",
  },
  "foot.board": { ko: "📸 인증 게시판", en: "📸 Photo board", ja: "📸 認証掲示板", zh: "📸 打卡墙" },
  /* 데이트 메뉴가 나오면 누가 계산할지 정하기 */
  "who.title": { ko: "누가 쏠까?", en: "Who's paying?", ja: "誰がおごる？", zh: "谁来请客？" },
  "who.man": { ko: "남자", en: "Him", ja: "男性", zh: "男生" },
  "who.woman": { ko: "여자", en: "Her", ja: "女性", zh: "女生" },
  "who.dutch": { ko: "더치페이", en: "Split it", ja: "割り勘", zh: "AA制" },
  "who.spin": { ko: "누가 쏠지 정하기", en: "Decide who pays", ja: "誰がおごるか決める", zh: "决定谁请客" },
  "who.again": { ko: "다시 정하기", en: "Try again", ja: "もう一度", zh: "重新决定" },
  "who.rolling": { ko: "두근두근...", en: "Drumroll...", ja: "ドキドキ...", zh: "心跳加速..." },
  "who.manPays": { ko: "오늘은 남자가 쏜다! 🎉", en: "He's paying tonight! 🎉", ja: "今日は男性のおごり！🎉", zh: "今天男生请客！🎉" },
  "who.womanPays": { ko: "오늘은 여자가 쏜다! 🎉", en: "She's paying tonight! 🎉", ja: "今日は女性のおごり！🎉", zh: "今天女生请客！🎉" },
  "who.dutchPays": { ko: "사이좋게 더치페이! 🤝", en: "Split it fair and square! 🤝", ja: "仲良く割り勘！🤝", zh: "和和气气AA制！🤝" },

  /* 누구나 볼 수 있는 읽을거리 페이지 */
  "page.guide": { ko: "📖 음식 가이드", en: "📖 Food guides", ja: "📖 フードガイド", zh: "📖 美食指南" },
  "page.guideDesc": {
    ko: "메뉴 고르는 요령부터 지역 음식 이야기까지, 저녁 고민에 도움이 되는 글을 모았어요.",
    en: "Tips for choosing a meal and stories about Korean food. (Articles are in Korean.)",
    ja: "メニュー選びのコツから地域の料理まで。（記事は韓国語です）",
    zh: "从挑选菜单的诀窍到各地美食故事。（文章为韩文）",
  },
  "page.menus": { ko: "🍽️ 메뉴 도감", en: "🍽️ Menu list", ja: "🍽️ メニュー図鑑", zh: "🍽️ 菜单图鉴" },
  "page.menusDesc": {
    ko: "룰렛에 들어 있는 메뉴 {n}가지를 종류별로 모았어요. 가격은 1인 기준 예상 금액이에요.",
    en: "All {n} menus in the roulette, by type. Prices are per-person estimates.",
    ja: "ルーレットに入っている{n}種類のメニューをジャンル別にまとめました。価格は1人あたりの目安です。",
    zh: "按类别整理了轮盘里的全部{n}道菜。价格为人均预估金额。",
  },
  "page.regions": { ko: "🗺️ 지역 대표 음식", en: "🗺️ Regional foods", ja: "🗺️ 地域の名物料理", zh: "🗺️ 地区代表美食" },
  "page.regionsDescLinked": {
    ko: "도파민 모드에 나오는 전국 {n}개 시·도의 대표 음식이에요. 지역 이름을 누르면 음식마다 어떤 맛인지, 어떻게 먹는지 소개한 글을 볼 수 있어요.",
    en: "Signature foods of Korea's {n} regions used in Dopamine mode. Tap a region for a guide to each dish (in Korean).",
    ja: "ドーパミンモードに登場する全国{n}地域の名物料理です。地域名を押すと料理ごとの紹介記事（韓国語）を読めます。",
    zh: "多巴胺模式中韩国{n}个市·道的代表美食。点击地区名称可查看每道菜的介绍（韩文）。",
  },
  "page.regionReadMore": { ko: "음식 이야기 읽기 →", en: "Read the food guide →", ja: "料理の紹介を読む →", zh: "阅读美食介绍 →" },
  "page.allRegions": { ko: "← 전체 지역", en: "← All regions", ja: "← 全地域", zh: "← 全部地区" },
  "page.regionFoods": { ko: "대표 음식", en: "Signature foods", ja: "名物料理", zh: "代表美食" },
  "page.regionTips": { ko: "여행 팁", en: "Travel tips", ja: "旅のヒント", zh: "旅行小贴士" },
  "page.findOnMap": { ko: "지도에서 가게 찾기 ↗", en: "Find on the map ↗", ja: "地図で探す ↗", zh: "在地图上查找 ↗" },
  "page.regionPosts": { ko: "이 지역 인증글", en: "Photo posts from here", ja: "この地域の投稿", zh: "该地区的打卡" },
  "page.otherRegions": { ko: "다른 지역", en: "Other regions", ja: "ほかの地域", zh: "其他地区" },
  "page.regionNote": {
    ko: "맛과 차림은 가게마다 다를 수 있어요. 가기 전에 영업시간과 가격을 확인해 보세요.",
    en: "Taste and serving style vary by restaurant. Check opening hours and prices before you go.",
    ja: "味や出し方は店によって異なります。行く前に営業時間と価格を確認してください。",
    zh: "口味和做法因店而异。出发前请确认营业时间和价格。",
  },
  "page.about": { ko: "사이트 소개", en: "About", ja: "サイト紹介", zh: "网站介绍" },
  "page.contact": { ko: "문의하기", en: "Contact", ja: "お問い合わせ", zh: "联系我们" },
  "page.privacy": { ko: "개인정보처리방침", en: "Privacy policy", ja: "プライバシーポリシー", zh: "隐私政策" },
  "page.terms": { ko: "이용약관", en: "Terms of use", ja: "利用規約", zh: "使用条款" },
  "page.koOnly": {
    ko: "",
    en: "This page is available in Korean only.",
    ja: "このページは韓国語のみです。",
    zh: "此页面仅提供韩文版。",
  },
  "page.readMore": { ko: "읽어보기 →", en: "Read →", ja: "読む →", zh: "阅读 →" },
  "page.allGuides": { ko: "← 가이드 목록", en: "← All guides", ja: "← ガイド一覧", zh: "← 指南列表" },
  "page.otherGuides": { ko: "다른 글", en: "More guides", ja: "ほかの記事", zh: "其他文章" },
  "page.tryRoulette": { ko: "🎡 룰렛 돌리러 가기", en: "🎡 Try the roulette", ja: "🎡 ルーレットを回す", zh: "🎡 去转轮盘" },
  "page.situations": { ko: "어울리는 상황", en: "Good for", ja: "おすすめの場面", zh: "适合的场景" },
  "home.exploreTitle": { ko: "둘러보기", en: "Explore", ja: "見てみる", zh: "随便看看" },
  "home.about": {
    ko: "'랜덤 맛 여행'은 룰렛이 고른 지역의 대표 음식을 먹으러 떠나는 사이트예요. 내 근처부터 전국까지 범위를 정해 돌리고, 먹고 인증하면 지도에 도장이 찍혀요. 로그인하지 않아도 룰렛을 돌려 보고, 음식 가이드와 인증 게시판을 구경할 수 있어요.",
    en: "Random Food Trip sends you off to eat a region's signature dish, picked by the roulette. Spin near you or nationwide, post a photo, and stamp the map. Without logging in you can spin and browse the guides and photo board.",
    ja: "ルーレットが選んだ地域の名物を食べに行くサイトです。近場から全国まで範囲を決めて回し、食べて投稿すると地図にスタンプが押されます。ログインしなくても回したり、ガイドや掲示板を見たりできます。",
    zh: "“随机美食之旅”由轮盘选出地区和当地美食，让你出发去吃。可从附近到全国设定范围，吃完打卡就会在地图上盖章。不用登录也能转轮盘，浏览美食指南和打卡墙。",
  },
  "home.guidesOpen": { ko: "음식 가이드 펼치기 ▾", en: "Show food guides ▾", ja: "フードガイドを開く ▾", zh: "展开美食指南 ▾" },
  "home.guidesClose": { ko: "숨기기 ▴", en: "Hide ▴", ja: "閉じる ▴", zh: "收起 ▴" },
  "home.recentMore": { ko: "전체 보기 →", en: "See all →", ja: "すべて見る →", zh: "查看全部 →" },
  "home.dopTitle": {
    ko: "🔥 로그인 없이 바로! 랜덤 맛 여행 룰렛",
    en: "🔥 No login needed! Random food trip roulette",
    ja: "🔥 ログイン不要！ランダムグルメ旅ルーレット",
    zh: "🔥 无需登录，马上开转！随机美食之旅轮盘",
  },
  "dop.guestProof": {
    ko: "📸 로그인하고 인증샷 올리기",
    en: "📸 Log in to post a proof photo",
    ja: "📸 ログインして証拠写真を投稿",
    zh: "📸 登录并上传打卡照",
  },
  "dop.guestNote": {
    ko: "손님으로 돌린 결과는 저장되지 않아요.",
    en: "Results aren't saved when you're not logged in.",
    ja: "ログインしていない結果は保存されません。",
    zh: "未登录时转出的结果不会被保存。",
  },

  "err.tooManySignups": {
    ko: "이 곳에서 회원가입이 너무 많았어요. 한 시간 뒤에 다시 시도해 주세요.",
    en: "Too many sign-ups from here. Please try again in an hour.",
    ja: "ここからの登録が多すぎます。1時間後にもう一度お試しください。",
    zh: "此处注册次数过多，请一小时后再试。",
  },
  "err.tooManyLogins": {
    ko: "로그인을 너무 많이 틀렸어요. 10분 뒤에 다시 시도해 주세요.",
    en: "Too many failed logins. Please try again in 10 minutes.",
    ja: "ログインの失敗が多すぎます。10分後にもう一度お試しください。",
    zh: "登录失败次数过多，请10分钟后再试。",
  },

  /* 인증샷 보너스 */
  "app.bonusLeft": { ko: "🎁 보너스", en: "🎁 Bonus", ja: "🎁 ボーナス", zh: "🎁 奖励" },
  "spin.bonus": {
    ko: "🎁 보너스로 돌리기 ({n}회 남음)",
    en: "🎁 Spin with bonus ({n} left)",
    ja: "🎁 ボーナスで回す（残り{n}回）",
    zh: "🎁 用奖励转（剩{n}次）",
  },
  "proof.bonusHint": {
    ko: "📸 인증하면 일반 룰렛 +1회! (하루 {max}번까지)",
    en: "📸 Post a proof photo for +1 roulette spin! (up to {max} a day)",
    ja: "📸 証拠写真を投稿すると通常ルーレット+1回！（1日{max}回まで）",
    zh: "📸 上传打卡照片，普通轮盘+1次！（每天最多{max}次）",
  },
  "proof.bonusGot": {
    ko: "🎁 일반 룰렛 보너스 +1회를 받았어요! 무료 횟수를 다 쓴 뒤에 쓸 수 있어요.",
    en: "🎁 You got +1 bonus roulette spin! It's used after your free spins.",
    ja: "🎁 通常ルーレットのボーナス+1回をゲット！無料回数を使い切った後に使えます。",
    zh: "🎁 获得普通轮盘奖励+1次！免费次数用完后即可使用。",
  },
  "proof.bonusCap": {
    ko: "오늘 받을 수 있는 인증 보너스(하루 {max}번)는 다 받았어요. 내일 또 인증해 주세요!",
    en: "You've reached today's proof bonus limit ({max} a day). Come back tomorrow!",
    ja: "今日の証拠写真ボーナス（1日{max}回）は受け取り済みです。また明日！",
    zh: "今天的打卡奖励（每天{max}次）已领完，明天再来吧！",
  },

  /* 결과 공유 */
  "share.button": { ko: "📤 공유하기", en: "📤 Share", ja: "📤 シェア", zh: "📤 分享" },
  "share.image": { ko: "🖼️ 이미지 저장", en: "🖼️ Save image", ja: "🖼️ 画像を保存", zh: "🖼️ 保存图片" },
  "share.copied": {
    ko: "링크를 복사했어요! 친구에게 붙여넣어 보내세요.",
    en: "Link copied! Paste it to your friends.",
    ja: "リンクをコピーしました！友達に送ってね。",
    zh: "链接已复制！发给朋友吧。",
  },
  "share.text": {
    ko: "{food} 나왔어요 ㅋㅋ 너도 돌려봐! 🎡",
    en: "I got {food} lol — spin yours! 🎡",
    ja: "{food}が出た笑 あなたも回してみて！🎡",
    zh: "我抽到了{food}哈哈，你也来转一下！🎡",
  },
  "share.panelTitle": { ko: "어디로 공유할까요?", en: "Share to…", ja: "どこにシェアする？", zh: "分享到哪里？" },
  "share.copyLink": { ko: "🔗 링크 복사", en: "🔗 Copy link", ja: "🔗 リンクをコピー", zh: "🔗 复制链接" },
  "share.copiedShort": { ko: "✔ 복사했어요!", en: "✔ Copied!", ja: "✔ コピーしました！", zh: "✔ 已复制！" },
  "share.kakaoHint": {
    ko: "카카오톡은 링크를 복사해서 채팅창에 붙여넣으면 미리보기가 떠요.",
    en: "For KakaoTalk, paste the copied link into a chat to show a preview.",
    ja: "カカオトークはリンクをコピーしてチャットに貼るとプレビューが出ます。",
    zh: "KakaoTalk 请复制链接后粘贴到聊天窗口，会显示预览。",
  },
  "share.close": { ko: "닫기", en: "Close", ja: "閉じる", zh: "关闭" },
  "share.cardTop": { ko: "오늘 내 운명의 음식", en: "Today's destined dish", ja: "今日の運命の料理", zh: "今天的命中注定美食" },
  "share.friendPick": {
    ko: "친구가 룰렛에서 뽑은 오늘의 메뉴",
    en: "Your friend's roulette pick for today",
    ja: "友達がルーレットで引いた今日のメニュー",
    zh: "朋友用轮盘抽到的今日菜单",
  },
  "share.tryMine": { ko: "🔥 나도 돌려보기", en: "🔥 Spin mine too", ja: "🔥 自分も回す", zh: "🔥 我也来转" },

  /* 오늘의 도파민 */
  "daily.button": { ko: "📅 오늘의 도파민 돌리기", en: "📅 Spin today's dopamine", ja: "📅 今日のドーパミンを回す", zh: "📅 转今日多巴胺" },
  "daily.hint": {
    ko: "오늘은 누가 돌려도 같은 결과! 친구랑 비교해 보세요.",
    en: "Same result for everyone today — compare with friends!",
    ja: "今日は誰が回しても同じ結果！友達と比べてみて。",
    zh: "今天谁转都是同一个结果！和朋友比比看。",
  },
  "daily.badge": { ko: "📅 오늘의 도파민", en: "📅 Today's dopamine", ja: "📅 今日のドーパミン", zh: "📅 今日多巴胺" },

  /* 친구들 중 계산할 사람 뽑기 */
  "friends.title": { ko: "🍻 오늘 누가 쏠까?", en: "🍻 Who's paying today?", ja: "🍻 今日は誰のおごり？", zh: "🍻 今天谁请客？" },
  "friends.desc": {
    ko: "같이 먹는 사람 이름을 적고 룰렛으로 정해요.",
    en: "Enter everyone's name and let the roulette decide.",
    ja: "一緒に食べる人の名前を入れてルーレットで決めよう。",
    zh: "写下一起吃饭的人，让轮盘来决定。",
  },
  "friends.placeholder": { ko: "이름 {n}", en: "Name {n}", ja: "名前 {n}", zh: "名字 {n}" },
  "friends.add": { ko: "+ 사람 추가", en: "+ Add person", ja: "+ 人を追加", zh: "+ 添加" },
  "friends.remove": { ko: "{name} 빼기", en: "Remove {name}", ja: "{name}を外す", zh: "移除{name}" },
  "friends.spin": { ko: "계산할 사람 뽑기", en: "Pick who pays", ja: "支払う人を決める", zh: "抽出买单的人" },
  "friends.again": { ko: "다시 뽑기", en: "Pick again", ja: "もう一度", zh: "再抽一次" },
  "friends.result": { ko: "🎉 오늘은 {name} 님이 쏜다!", en: "🎉 {name} is paying today!", ja: "🎉 今日は{name}さんのおごり！", zh: "🎉 今天{name}请客！" },
  "friends.need": {
    ko: "이름을 2명 이상 적어 주세요.",
    en: "Enter at least 2 names.",
    ja: "名前を2人以上入れてください。",
    zh: "请至少填写2个名字。",
  },

  /* 지역 정복 도장판 */
  "stamps.title": { ko: "🗺️ 지역 정복 {n}/{total}", en: "🗺️ Regions conquered {n}/{total}", ja: "🗺️ 地域制覇 {n}/{total}", zh: "🗺️ 地区征服 {n}/{total}" },
  "stamps.desc": {
    ko: "인증샷을 올린 지역에 도장이 찍혀요. 지도를 다 채워서 전국을 정복해 보세요!",
    en: "Post a proof photo to stamp a region on the map. Fill the whole map!",
    ja: "証拠写真を投稿した地域の地図にスタンプ。地図を全部埋めよう！",
    zh: "上传打卡照片的地区会在地图上盖章。把地图填满吧！",
  },
  "stamps.mapLabel": { ko: "지역 정복 지도", en: "Region stamp map", ja: "地域制覇マップ", zh: "地区征服地图" },
  "stamps.notYet": { ko: "아직 안 감", en: "Not yet", ja: "未訪問", zh: "未去过" },
  "stamps.eastSea": { ko: "동해", en: "East Sea", ja: "東海", zh: "东海" },
  "stamps.westSea": { ko: "서해", en: "West Sea", ja: "西海", zh: "西海" },
  "stamps.southSea": { ko: "남해 🌊", en: "South Sea 🌊", ja: "南海 🌊", zh: "南海 🌊" },
  "stamps.nextHint": {
    ko: "아직 {n}곳 남았어요. 룰렛을 돌려 다음 목적지를 정해 보세요!",
    en: "{n} regions to go. Spin to pick your next destination!",
    ja: "あと{n}か所。ルーレットで次の目的地を決めよう！",
    zh: "还剩{n}个地区。转轮盘决定下一个目的地吧！",
  },
  "stamps.doneHint": {
    ko: "전국 지도를 다 채웠어요! 이제 같은 지역의 다른 음식에 도전해 보세요.",
    en: "You filled the whole map! Now try other dishes in each region.",
    ja: "地図を全部埋めました！同じ地域の別の料理にも挑戦しよう。",
    zh: "地图已全部填满！去挑战各地区的其他美食吧。",
  },
  "stamps.done": { ko: "🏆 전국 정복 완료!", en: "🏆 All of Korea conquered!", ja: "🏆 全国制覇達成！", zh: "🏆 已征服全韩国！" },
  "stamps.stamped": { ko: "정복", en: "Done", ja: "制覇", zh: "已征服" },

  /* 이번 주 인기 인증 */
  "popular.title": { ko: "🔥 이번 주 인기 인증", en: "🔥 This week's top photos", ja: "🔥 今週の人気投稿", zh: "🔥 本周热门打卡" },
} satisfies Record<string, L10n>;

export type MessageKey = keyof typeof MESSAGES;

export function translate(lang: Lang, key: MessageKey, vars?: Record<string, string | number>) {
  let text: string = MESSAGES[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}
