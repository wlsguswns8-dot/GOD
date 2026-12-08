import type { L10n } from "./i18n";

export type RegionFood = {
  /** 언어별 이름. ko 는 인증샷 기록에 저장하는 고유값이기도 하다. 이미 있는 음식의 ko 는 바꾸지 않는다. */
  name: L10n;
  emoji: string;
};

export type Region = {
  /** 룰렛 칸에 들어가는 짧은 한국어 이름. 인증샷 기록에 저장하는 고유값이다. */
  id: string;
  /** 지역 소개 페이지 주소에 쓰는 영문 이름 (/regions/seoul). 한 번 정하면 바꾸지 않는다. */
  slug: string;
  /** 룰렛 칸에 들어가는 짧은 이름 */
  short: L10n;
  /** 결과 화면에 보여줄 이름 */
  name: L10n;
  foods: RegionFood[];
};

const f = (ko: string, en: string, ja: string, zh: string, emoji: string): RegionFood => ({
  name: { ko, en, ja, zh },
  emoji,
});

export const REGIONS: Region[] = [
  {
    id: "서울",
    slug: "seoul",
    short: { ko: "서울", en: "Seoul", ja: "ソウル", zh: "首尔" },
    name: { ko: "서울특별시", en: "Seoul", ja: "ソウル特別市", zh: "首尔特别市" },
    foods: [
      f("장충동 족발", "Jangchung-dong Jokbal (Pig's Trotters)", "奨忠洞のチョッパル", "奖忠洞猪蹄", "🍖"),
      f("신당동 떡볶이", "Sindang-dong Tteokbokki", "新堂洞のトッポッキ", "新堂洞辣炒年糕", "🌶️"),
      f("광장시장 빈대떡", "Gwangjang Market Bindaetteok (Mung Bean Pancake)", "広蔵市場のピンデトッ", "广藏市场绿豆煎饼", "🥞"),
      f("을지로 평양냉면", "Euljiro Pyongyang Cold Noodles", "乙支路の平壌冷麺", "乙支路平壤冷面", "🍜"),
      f("을지로 노가리", "Euljiro Nogari (Dried Pollock & Beer)", "乙支路のノガリ（干し鱈と生ビール）", "乙支路烤明太鱼干配啤酒", "🍺"),
      f("왕십리 곱창", "Wangsimni Gopchang (Grilled Intestines)", "往十里のコプチャン", "往十里烤肥肠", "🔥"),
      f("마포 돼지갈비", "Mapo Pork Ribs", "麻浦の豚カルビ", "麻浦烤猪排骨", "🍖"),
    ],
  },
  {
    id: "부산",
    slug: "busan",
    short: { ko: "부산", en: "Busan", ja: "釜山", zh: "釜山" },
    name: { ko: "부산광역시", en: "Busan", ja: "釜山広域市", zh: "釜山广域市" },
    foods: [
      f("돼지국밥", "Dwaeji Gukbap (Pork Rice Soup)", "テジクッパ", "猪肉汤饭", "🍲"),
      f("밀면", "Milmyeon (Busan Cold Noodles)", "ミルミョン", "釜山小麦冷面", "🍜"),
      f("씨앗호떡", "Ssiat Hotteok (Seed-filled Pancake)", "シアッホットク", "坚果糖饼", "🥮"),
      f("부산 어묵", "Busan Fish Cake", "釜山おでん", "釜山鱼糕", "🍢"),
      f("부산 낙곱새", "Busan Nakgopsae (Octopus, Tripe & Shrimp Stew)", "釜山のナッコプセ", "釜山章鱼肥肠虾火锅", "🐙"),
      f("기장 꼼장어", "Gijang Grilled Hagfish", "機張のコムジャンオ", "机张烤盲鳗", "🔥"),
      f("비빔당면", "Bibim Dangmyeon (Spicy Glass Noodles)", "ビビンタンミョン", "拌粉条", "🍝"),
    ],
  },
  {
    id: "대구",
    slug: "daegu",
    short: { ko: "대구", en: "Daegu", ja: "大邱", zh: "大邱" },
    name: { ko: "대구광역시", en: "Daegu", ja: "大邱広域市", zh: "大邱广域市" },
    foods: [
      f("막창구이", "Grilled Makchang (Pork Intestines)", "マクチャン焼き", "烤猪大肠", "🔥"),
      f("납작만두", "Napjak Mandu (Flat Dumplings)", "ナプチャクマンドゥ", "大邱扁饺子", "🥟"),
      f("동인동 찜갈비", "Dongin-dong Spicy Braised Ribs", "東仁洞のチムカルビ", "东仁洞辣炖排骨", "🌶️"),
      f("뭉티기", "Mungtigi (Fresh Raw Beef)", "ムンティギ（牛刺し）", "生牛肉片", "🥩"),
      f("따로국밥", "Ttaro Gukbap (Spicy Beef Soup with Rice on the Side)", "タロクッパ", "大邱辣牛肉汤饭", "🍲"),
      f("대구 무침회", "Daegu Muchimhoe (Spicy Raw Fish Salad)", "大邱のムチムフェ", "大邱凉拌生鱼片", "🐟"),
      f("야끼우동", "Yakki Udon (Spicy Stir-fried Udon)", "ヤッキウドン（辛い焼きうどん）", "大邱辣炒乌冬", "🍜"),
    ],
  },
  {
    id: "인천",
    slug: "incheon",
    short: { ko: "인천", en: "Incheon", ja: "仁川", zh: "仁川" },
    name: { ko: "인천광역시", en: "Incheon", ja: "仁川広域市", zh: "仁川广域市" },
    foods: [
      f("차이나타운 짜장면", "Chinatown Jajangmyeon", "チャイナタウンのジャージャー麺", "中华街炸酱面", "🍜"),
      f("신포 닭강정", "Sinpo Dakgangjeong (Sweet Crispy Chicken)", "新浦のタッカンジョン", "新浦甜辣炸鸡块", "🍗"),
      f("쫄면", "Jjolmyeon (Chewy Spicy Noodles)", "チョルミョン", "辣拌筋面", "🍝"),
      f("화평동 냉면", "Hwapyeong-dong Giant Bowl Cold Noodles", "花平洞の洗面器冷麺", "花平洞大碗冷面", "🍜"),
      f("물텀벙이탕", "Multeombeong-i Tang (Spicy Monkfish Stew)", "ムルトンボンイタン（アンコウ鍋）", "辣炖鮟鱇鱼汤", "🐟"),
      f("차이나타운 공갈빵", "Chinatown Gonggalppang (Hollow Bread)", "チャイナタウンのコンガルパン", "中华街空心饼", "🥯"),
    ],
  },
  {
    id: "광주",
    slug: "gwangju",
    short: { ko: "광주", en: "Gwangju", ja: "光州", zh: "光州" },
    name: { ko: "광주광역시", en: "Gwangju", ja: "光州広域市", zh: "光州广域市" },
    foods: [
      f("상추튀김", "Sangchu Twigim (Fritters with Lettuce)", "サンチュティギム", "生菜包炸物", "🥬"),
      f("송정 떡갈비", "Songjeong Tteokgalbi", "松汀のトッカルビ", "松汀牛肉饼", "🍖"),
      f("육전", "Yukjeon (Beef Pancake)", "ユクチョン（牛肉のチヂミ）", "煎牛肉片", "🥩"),
      f("오리탕", "Oritang (Duck Stew)", "オリタン（鴨鍋）", "鸭肉汤", "🦆"),
      f("무등산 보리밥", "Mudeungsan Barley Rice Set", "無等山の麦ご飯定食", "无等山大麦饭套餐", "🍚"),
      f("애호박찌개", "Aehobak-jjigae (Spicy Zucchini & Pork Stew)", "エホバクチゲ（ズッキーニチゲ）", "西葫芦猪肉辣汤", "🥘"),
    ],
  },
  {
    id: "대전",
    slug: "daejeon",
    short: { ko: "대전", en: "Daejeon", ja: "大田", zh: "大田" },
    name: { ko: "대전광역시", en: "Daejeon", ja: "大田広域市", zh: "大田广域市" },
    foods: [
      f("대전 칼국수", "Daejeon Kalguksu", "大田のカルグクス", "大田刀切面", "🍜"),
      f("두부두루치기", "Dubu Duruchigi (Spicy Stir-fried Tofu)", "トゥブトゥルチギ", "辣炒豆腐", "🌶️"),
      f("튀김소보로", "Fried Soboro Bread", "揚げソボロパン", "炸酥皮面包", "🍞"),
      f("숯골 냉면", "Sutgol Cold Noodles", "スッコルの冷麺", "炭谷冷面", "🍜"),
      f("구즉 도토리묵밥", "Gujeuk Acorn Jelly Rice Soup", "九則のどんぐりムッパ", "九则橡子凉粉汤饭", "🥣"),
    ],
  },
  {
    id: "울산",
    slug: "ulsan",
    short: { ko: "울산", en: "Ulsan", ja: "蔚山", zh: "蔚山" },
    name: { ko: "울산광역시", en: "Ulsan", ja: "蔚山広域市", zh: "蔚山广域市" },
    foods: [
      f("언양불고기", "Eonyang Bulgogi", "彦陽のプルコギ", "彦阳烤牛肉", "🥩"),
      f("울산 물회", "Ulsan Mulhoe (Cold Raw Fish Soup)", "蔚山のムルフェ", "蔚山冷生鱼片汤", "🐟"),
      f("장어구이", "Grilled Eel", "うなぎの焼き物", "烤鳗鱼", "🔥"),
      f("방어진 활어회", "Bangeojin Fresh Raw Fish", "方魚津の活魚刺身", "方鱼津活鱼生鱼片", "🐟"),
      f("울산 돌미역국", "Ulsan Wild Seaweed Soup", "蔚山の岩ワカメスープ", "蔚山野生海带汤", "🥣"),
    ],
  },
  {
    id: "세종",
    slug: "sejong",
    short: { ko: "세종", en: "Sejong", ja: "世宗", zh: "世宗" },
    name: { ko: "세종특별자치시", en: "Sejong City", ja: "世宗特別自治市", zh: "世宗特别自治市" },
    foods: [
      f("조치원 복숭아 빙수", "Jochiwon Peach Bingsu", "鳥致院の桃ピンス", "鸟致院桃子刨冰", "🍑"),
      f("세종 두부전골", "Sejong Tofu Hot Pot", "世宗の豆腐鍋", "世宗豆腐火锅", "🍲"),
      f("조치원 국밥", "Jochiwon Gukbap (Rice Soup)", "鳥致院のクッパ", "鸟致院汤饭", "🍚"),
    ],
  },
  {
    id: "경기",
    slug: "gyeonggi",
    short: { ko: "경기", en: "Gyeonggi", ja: "京畿", zh: "京畿" },
    name: { ko: "경기도", en: "Gyeonggi Province", ja: "京畿道", zh: "京畿道" },
    foods: [
      f("수원 왕갈비", "Suwon Wanggalbi (Giant Beef Ribs)", "水原のワンカルビ", "水原大排骨", "🍖"),
      f("의정부 부대찌개", "Uijeongbu Budae-jjigae (Army Stew)", "議政府のプデチゲ", "议政府部队锅", "🍲"),
      f("포천 이동갈비", "Pocheon Idong Galbi", "抱川のイドンカルビ", "抱川二东排骨", "🥩"),
      f("이천 쌀밥 정식", "Icheon Rice Set Meal", "利川のお米定食", "利川米饭套餐", "🍚"),
      f("송탄 부대찌개", "Songtan Budae-jjigae (Cheesy Army Stew)", "松炭のプデチゲ", "松炭部队锅", "🧀"),
      f("양평 해장국", "Yangpyeong Haejangguk (Hangover Soup)", "楊平のヘジャンクッ", "杨平解酒汤", "🍲"),
      f("파주 장단콩 두부", "Paju Jangdan Bean Tofu", "坡州の長湍豆の豆腐", "坡州长湍豆豆腐", "🫘"),
      f("가평 잣국수", "Gapyeong Pine Nut Noodles", "加平の松の実ククス", "加平松子面", "🍜"),
    ],
  },
  {
    id: "강원",
    slug: "gangwon",
    short: { ko: "강원", en: "Gangwon", ja: "江原", zh: "江原" },
    name: { ko: "강원특별자치도", en: "Gangwon Province", ja: "江原特別自治道", zh: "江原特别自治道" },
    foods: [
      f("춘천 닭갈비", "Chuncheon Dakgalbi", "春川のタッカルビ", "春川辣炒鸡排", "🍗"),
      f("춘천 막국수", "Chuncheon Makguksu", "春川のマッククス", "春川荞麦凉面", "🍜"),
      f("강릉 초당순두부", "Gangneung Chodang Soft Tofu", "江陵の草堂スンドゥブ", "江陵草堂嫩豆腐", "🥣"),
      f("속초 오징어순대", "Sokcho Stuffed Squid (Ojingeo Sundae)", "束草のイカスンデ", "束草鱿鱼米肠", "🦑"),
      f("강릉 장칼국수", "Gangneung Jang-kalguksu (Spicy Paste Noodles)", "江陵のチャンカルグクス", "江陵辣酱刀切面", "🍜"),
      f("정선 곤드레밥", "Jeongseon Gondeure Rice (Thistle Rice)", "旌善のコンドゥレご飯", "旌善山菜饭", "🍚"),
      f("횡성 한우", "Hoengseong Hanwoo Beef", "横城の韓牛", "横城韩牛", "🥩"),
      f("봉평 메밀전병", "Bongpyeong Buckwheat Crepe Roll", "蓬坪のそばチョンビョン", "蓬坪荞麦煎饼卷", "🌯"),
    ],
  },
  {
    id: "충북",
    slug: "chungbuk",
    short: { ko: "충북", en: "Chungbuk", ja: "忠北", zh: "忠北" },
    name: { ko: "충청북도", en: "North Chungcheong Province", ja: "忠清北道", zh: "忠清北道" },
    foods: [
      f("청주 삼겹살", "Cheongju Pork Belly", "清州のサムギョプサル", "清州烤五花肉", "🥓"),
      f("충주 올갱이국", "Chungju Olgaengi-guk (Marsh Snail Soup)", "忠州のオルケンイクッ（タニシ汁）", "忠州螺蛳汤", "🍲"),
      f("단양 마늘떡갈비", "Danyang Garlic Tteokgalbi", "丹陽のニンニクトッカルビ", "丹阳大蒜牛肉饼", "🧄"),
      f("제천 빨간오뎅", "Jecheon Red Fish Cake Skewers", "堤川の赤いおでん", "堤川辣鱼糕串", "🍢"),
      f("옥천 생선국수", "Okcheon Fish Noodle Soup", "沃川の魚ククス", "沃川鱼汤面", "🍜"),
    ],
  },
  {
    id: "충남",
    slug: "chungnam",
    short: { ko: "충남", en: "Chungnam", ja: "忠南", zh: "忠南" },
    name: { ko: "충청남도", en: "South Chungcheong Province", ja: "忠清南道", zh: "忠清南道" },
    foods: [
      f("병천순대", "Byeongcheon Sundae", "並川のスンデ", "并川米肠", "🌭"),
      f("서산 게국지", "Seosan Gegukji (Crab Kimchi Stew)", "瑞山のケグッチ", "瑞山螃蟹泡菜汤", "🦀"),
      f("천안 호두과자", "Cheonan Walnut Cakes", "天安のくるみ菓子", "天安核桃饼", "🌰"),
      f("태안 꽃게탕", "Taean Blue Crab Stew", "泰安のワタリガニ鍋", "泰安花蟹汤", "🦀"),
      f("홍성 한우", "Hongseong Hanwoo Beef", "洪城の韓牛", "洪城韩牛", "🥩"),
      f("서천 주꾸미볶음", "Seocheon Spicy Webfoot Octopus", "舒川のチュクミ炒め", "舒川辣炒小章鱼", "🐙"),
    ],
  },
  {
    id: "전북",
    slug: "jeonbuk",
    short: { ko: "전북", en: "Jeonbuk", ja: "全北", zh: "全北" },
    name: { ko: "전북특별자치도", en: "Jeonbuk Province", ja: "全北特別自治道", zh: "全北特别自治道" },
    foods: [
      f("전주비빔밥", "Jeonju Bibimbap", "全州ビビンバ", "全州拌饭", "🍚"),
      f("전주 콩나물국밥", "Jeonju Bean Sprout Rice Soup", "全州の豆もやしクッパ", "全州豆芽汤饭", "🍲"),
      f("군산 짬뽕", "Gunsan Jjamppong", "群山のチャンポン", "群山炒码面", "🌶️"),
      f("남원 추어탕", "Namwon Loach Soup (Chueotang)", "南原のチュオタン", "南原泥鳅汤", "🐟"),
      f("전주 피순대", "Jeonju Blood Sundae", "全州のピスンデ", "全州血米肠", "🌭"),
      f("익산 황등비빔밥", "Iksan Hwangdeung Bibimbap", "益山の黄登ビビンバ", "益山黄登拌饭", "🍚"),
      f("부안 바지락죽", "Buan Clam Porridge", "扶安のアサリ粥", "扶安花蛤粥", "🥣"),
      f("고창 풍천장어", "Gochang Pungcheon Eel", "高敞の風川うなぎ", "高敞风川鳗鱼", "🔥"),
    ],
  },
  {
    id: "전남",
    slug: "jeonnam",
    short: { ko: "전남", en: "Jeonnam", ja: "全南", zh: "全南" },
    name: { ko: "전라남도", en: "South Jeolla Province", ja: "全羅南道", zh: "全罗南道" },
    foods: [
      f("여수 게장백반", "Yeosu Marinated Crab Set Meal", "麗水のケジャン定食", "丽水酱蟹套餐", "🦀"),
      f("목포 낙지탕탕이", "Mokpo Nakji Tangtangi (Chopped Live Octopus)", "木浦のナクチタンタンイ", "木浦生拌章鱼", "🐙"),
      f("벌교 꼬막정식", "Beolgyo Cockle Set Meal", "筏橋の赤貝定食", "筏桥血蚶套餐", "🐚"),
      f("나주곰탕", "Naju Gomtang (Beef Soup)", "羅州コムタン", "罗州牛骨汤", "🍲"),
      f("담양 떡갈비", "Damyang Tteokgalbi", "潭陽のトッカルビ", "潭阳牛肉饼", "🍖"),
      f("영광 굴비정식", "Yeonggwang Dried Croaker Set Meal", "霊光のクルビ定食", "灵光黄鱼干套餐", "🐟"),
      f("순천 짱뚱어탕", "Suncheon Mudskipper Soup", "順天のチャンットゥンオタン", "顺天弹涂鱼汤", "🍲"),
    ],
  },
  {
    id: "경북",
    slug: "gyeongbuk",
    short: { ko: "경북", en: "Gyeongbuk", ja: "慶北", zh: "庆北" },
    name: { ko: "경상북도", en: "North Gyeongsang Province", ja: "慶尚北道", zh: "庆尚北道" },
    foods: [
      f("안동찜닭", "Andong Jjimdak (Braised Chicken)", "安東チムタク", "安东炖鸡", "🍗"),
      f("영덕 대게", "Yeongdeok Snow Crab", "盈徳のズワイガニ", "盈德雪蟹", "🦀"),
      f("포항 물회", "Pohang Mulhoe (Cold Raw Fish Soup)", "浦項のムルフェ", "浦项冷生鱼片汤", "🐟"),
      f("경주 황남빵", "Gyeongju Hwangnam Bread", "慶州の皇南パン", "庆州皇南饼", "🍞"),
      f("안동 간고등어", "Andong Salted Mackerel", "安東の塩サバ", "安东咸鲭鱼", "🐟"),
      f("경주 찰보리빵", "Gyeongju Glutinous Barley Pancake", "慶州のもち麦パン", "庆州糯大麦饼", "🥞"),
      f("청도 미나리 삼겹살", "Cheongdo Water Parsley & Pork Belly", "清道のセリとサムギョプサル", "清道水芹配烤五花肉", "🌿"),
    ],
  },
  {
    id: "경남",
    slug: "gyeongnam",
    short: { ko: "경남", en: "Gyeongnam", ja: "慶南", zh: "庆南" },
    name: { ko: "경상남도", en: "South Gyeongsang Province", ja: "慶尚南道", zh: "庆尚南道" },
    foods: [
      f("진주냉면", "Jinju Cold Noodles", "晋州冷麺", "晋州冷面", "🍜"),
      f("통영 충무김밥", "Tongyeong Chungmu Gimbap", "統営の忠武キンパ", "统营忠武紫菜包饭", "🍙"),
      f("마산 아귀찜", "Masan Spicy Braised Monkfish", "馬山のアグチム", "马山辣炖鮟鱇鱼", "🌶️"),
      f("거제 멍게비빔밥", "Geoje Sea Squirt Bibimbap", "巨済のホヤビビンバ", "巨济海鞘拌饭", "🍚"),
      f("진주비빔밥", "Jinju Bibimbap", "晋州ビビンバ", "晋州拌饭", "🍚"),
      f("통영 꿀빵", "Tongyeong Honey Bread", "統営のクルパン", "统营蜂蜜面包", "🍯"),
      f("하동 재첩국", "Hadong Freshwater Clam Soup", "河東のシジミ汁", "河东河蚬汤", "🐚"),
      f("남해 멸치쌈밥", "Namhae Anchovy Ssambap", "南海のイワシサムパプ", "南海鳀鱼包饭", "🐟"),
    ],
  },
  {
    id: "제주",
    slug: "jeju",
    short: { ko: "제주", en: "Jeju", ja: "済州", zh: "济州" },
    name: { ko: "제주특별자치도", en: "Jeju Island", ja: "済州特別自治道", zh: "济州特别自治道" },
    foods: [
      f("제주 흑돼지", "Jeju Black Pork", "済州の黒豚", "济州黑猪肉", "🐷"),
      f("고기국수", "Gogi Guksu (Pork Noodle Soup)", "コギグクス", "济州猪肉汤面", "🍜"),
      f("갈치조림", "Braised Hairtail Fish", "太刀魚の煮付け", "红烧带鱼", "🐟"),
      f("몸국", "Momguk (Seaweed Pork Soup)", "モムクッ", "海藻猪骨汤", "🍲"),
      f("해물뚝배기", "Haemul Ttukbaegi (Seafood Hot Pot)", "ヘムルトゥッペギ（海鮮鍋）", "海鲜砂锅", "🦐"),
      f("성게미역국", "Sea Urchin Seaweed Soup", "ウニのわかめスープ", "海胆海带汤", "🥣"),
      f("오메기떡", "Omegi-tteok (Jeju Millet Rice Cake)", "オメギトッ", "济州小米年糕", "🍡"),
    ],
  },
];

/** 한국 시간 기준 오늘 날짜 (YYYY-MM-DD). 브라우저와 서버가 같은 날짜를 쓰게 한다. */
export function kstDay(now = new Date()) {
  return now.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}

/** 같은 문자열이면 항상 같은 값이 나오는 간단한 해시 (FNV-1a). */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 오늘의 도파민. 같은 날에는 누가 돌려도 같은 지역과 음식이 나온다. */
export function dailyDopamine(day: string) {
  const h = hash(`dopamine-${day}`);
  const index = h % REGIONS.length;
  const region = REGIONS[index];
  const food = region.foods[Math.floor(h / REGIONS.length) % region.foods.length];
  return { index, region, food };
}

/** 저장된 지역 id 와 음식 이름으로 지역 음식을 찾는다. 공유 주소를 풀 때 쓴다. */
export function findRegionFood(regionId: string, foodKo: string) {
  const region = REGIONS.find((r) => r.id === regionId);
  const food = region?.foods.find((f) => f.name.ko === foodKo);
  return region && food ? { region, food } : null;
}

/** 지역 소개 페이지 주소의 영문 이름으로 지역을 찾는다. */
export function findRegionBySlug(slug: string) {
  return REGIONS.find((r) => r.slug === slug) ?? null;
}

/** 지역 소개 페이지 주소. 지역 id(한국어)로 찾는다. */
export function regionHref(regionId: string) {
  const region = REGIONS.find((r) => r.id === regionId);
  return region ? `/regions/${region.slug}` : "/regions";
}

/** 하루에 돌릴 수 있는 랜덤 맛 여행(도파민) 룰렛 횟수. 오늘의 도파민은 누가 돌려도 같은 결과라 세지 않는다. */
export const DOPAMINE_DAILY = 3;

/** 시·도의 대표 지점(위도, 경도). 광역시는 시청, 도는 대략 한가운데. 내 위치에서 가까운 곳을 고를 때 쓴다. */
const REGION_POS: Record<string, [number, number]> = {
  서울: [37.5665, 126.978],
  부산: [35.1796, 129.0756],
  대구: [35.8714, 128.6014],
  인천: [37.4563, 126.7052],
  광주: [35.1595, 126.8526],
  대전: [36.3504, 127.3845],
  울산: [35.5384, 129.3114],
  세종: [36.48, 127.289],
  경기: [37.4138, 127.5183],
  강원: [37.8228, 128.1555],
  충북: [36.8, 127.7],
  충남: [36.5184, 126.8],
  전북: [35.7175, 127.153],
  전남: [34.8679, 126.991],
  경북: [36.4919, 128.8889],
  경남: [35.4606, 128.2132],
  제주: [33.4996, 126.5312],
};

/** 두 지점 사이의 거리(km). 지구를 공으로 보고 계산한다. */
function distanceKm(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLng = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** 반경 선택지(km). 0 은 전국. */
export const RADIUS_OPTIONS = [50, 100, 200, 0] as const;
export type Radius = (typeof RADIUS_OPTIONS)[number];

/** 룰렛이 너무 시시하지 않도록 반경이 좁아도 가까운 곳은 이만큼 넣는다. */
const NEAR_MIN = 2;

/**
 * 내 위치에서 반경 안에 있는 시·도. 가까운 순서로 돌려준다.
 * 반경 안이 너무 적으면 가장 가까운 NEAR_MIN 곳은 넣는다. radius 가 0 이면 전국.
 */
export function nearbyRegions(pos: [number, number], radius: Radius): Region[] {
  if (radius === 0) return REGIONS;
  const sorted = REGIONS.map((r) => ({ r, d: distanceKm(pos, REGION_POS[r.id]) })).sort((x, y) => x.d - y.d);
  return sorted.filter((x, i) => x.d <= radius || i < NEAR_MIN).map((x) => x.r);
}

/** 두 시·도 대표 지점 사이의 직선거리(km). 모르는 지역이면 null. 여행 교통비를 어림잡는 데 쓴다. */
export function regionDistanceKm(a: string, b: string) {
  const pa = REGION_POS[a];
  const pb = REGION_POS[b];
  return pa && pb ? distanceKm(pa, pb) : null;
}
