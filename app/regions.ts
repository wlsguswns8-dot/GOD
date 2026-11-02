import type { L10n } from "./i18n";

export type RegionFood = {
  /** 언어별 이름. ko 는 인증샷 기록에 저장하는 고유값이기도 하다. */
  name: L10n;
  emoji: string;
};

export type Region = {
  /** 룰렛 칸에 들어가는 짧은 한국어 이름. 인증샷 기록에 저장하는 고유값이다. */
  id: string;
  /** 룰렛 칸에 들어가는 짧은 이름 */
  short: L10n;
  /** 결과 화면에 보여줄 이름 */
  name: L10n;
  foods: RegionFood[];
};

const f = (ko: string, en: string, ja: string, emoji: string): RegionFood => ({ name: { ko, en, ja }, emoji });

export const REGIONS: Region[] = [
  {
    id: "서울",
    short: { ko: "서울", en: "Seoul", ja: "ソウル" },
    name: { ko: "서울특별시", en: "Seoul", ja: "ソウル特別市" },
    foods: [
      f("장충동 족발", "Jangchung-dong Jokbal (Pig's Trotters)", "奨忠洞のチョッパル", "🍖"),
      f("신당동 떡볶이", "Sindang-dong Tteokbokki", "新堂洞のトッポッキ", "🌶️"),
      f("광장시장 빈대떡", "Gwangjang Market Bindaetteok (Mung Bean Pancake)", "広蔵市場のピンデトッ", "🥞"),
      f("을지로 평양냉면", "Euljiro Pyongyang Cold Noodles", "乙支路の平壌冷麺", "🍜"),
    ],
  },
  {
    id: "부산",
    short: { ko: "부산", en: "Busan", ja: "釜山" },
    name: { ko: "부산광역시", en: "Busan", ja: "釜山広域市" },
    foods: [
      f("돼지국밥", "Dwaeji Gukbap (Pork Rice Soup)", "テジクッパ", "🍲"),
      f("밀면", "Milmyeon (Busan Cold Noodles)", "ミルミョン", "🍜"),
      f("씨앗호떡", "Ssiat Hotteok (Seed-filled Pancake)", "シアッホットク", "🥮"),
      f("부산 어묵", "Busan Fish Cake", "釜山おでん", "🍢"),
    ],
  },
  {
    id: "대구",
    short: { ko: "대구", en: "Daegu", ja: "大邱" },
    name: { ko: "대구광역시", en: "Daegu", ja: "大邱広域市" },
    foods: [
      f("막창구이", "Grilled Makchang (Pork Intestines)", "マクチャン焼き", "🔥"),
      f("납작만두", "Napjak Mandu (Flat Dumplings)", "ナプチャクマンドゥ", "🥟"),
      f("동인동 찜갈비", "Dongin-dong Spicy Braised Ribs", "東仁洞のチムカルビ", "🌶️"),
      f("뭉티기", "Mungtigi (Fresh Raw Beef)", "ムンティギ（牛刺し）", "🥩"),
    ],
  },
  {
    id: "인천",
    short: { ko: "인천", en: "Incheon", ja: "仁川" },
    name: { ko: "인천광역시", en: "Incheon", ja: "仁川広域市" },
    foods: [
      f("차이나타운 짜장면", "Chinatown Jajangmyeon", "チャイナタウンのジャージャー麺", "🍜"),
      f("신포 닭강정", "Sinpo Dakgangjeong (Sweet Crispy Chicken)", "新浦のタッカンジョン", "🍗"),
      f("쫄면", "Jjolmyeon (Chewy Spicy Noodles)", "チョルミョン", "🍝"),
    ],
  },
  {
    id: "광주",
    short: { ko: "광주", en: "Gwangju", ja: "光州" },
    name: { ko: "광주광역시", en: "Gwangju", ja: "光州広域市" },
    foods: [
      f("상추튀김", "Sangchu Twigim (Fritters with Lettuce)", "サンチュティギム", "🥬"),
      f("송정 떡갈비", "Songjeong Tteokgalbi", "松汀のトッカルビ", "🍖"),
      f("육전", "Yukjeon (Beef Pancake)", "ユクチョン（牛肉のチヂミ）", "🥩"),
      f("오리탕", "Oritang (Duck Stew)", "オリタン（鴨鍋）", "🦆"),
    ],
  },
  {
    id: "대전",
    short: { ko: "대전", en: "Daejeon", ja: "大田" },
    name: { ko: "대전광역시", en: "Daejeon", ja: "大田広域市" },
    foods: [
      f("대전 칼국수", "Daejeon Kalguksu", "大田のカルグクス", "🍜"),
      f("두부두루치기", "Dubu Duruchigi (Spicy Stir-fried Tofu)", "トゥブトゥルチギ", "🌶️"),
      f("튀김소보로", "Fried Soboro Bread", "揚げソボロパン", "🍞"),
    ],
  },
  {
    id: "울산",
    short: { ko: "울산", en: "Ulsan", ja: "蔚山" },
    name: { ko: "울산광역시", en: "Ulsan", ja: "蔚山広域市" },
    foods: [
      f("언양불고기", "Eonyang Bulgogi", "彦陽のプルコギ", "🥩"),
      f("울산 물회", "Ulsan Mulhoe (Cold Raw Fish Soup)", "蔚山のムルフェ", "🐟"),
      f("장어구이", "Grilled Eel", "うなぎの焼き物", "🔥"),
    ],
  },
  {
    id: "세종",
    short: { ko: "세종", en: "Sejong", ja: "世宗" },
    name: { ko: "세종특별자치시", en: "Sejong City", ja: "世宗特別自治市" },
    foods: [
      f("조치원 복숭아 빙수", "Jochiwon Peach Bingsu", "鳥致院の桃ピンス", "🍑"),
      f("세종 두부전골", "Sejong Tofu Hot Pot", "世宗の豆腐鍋", "🍲"),
      f("조치원 국밥", "Jochiwon Gukbap (Rice Soup)", "鳥致院のクッパ", "🍚"),
    ],
  },
  {
    id: "경기",
    short: { ko: "경기", en: "Gyeonggi", ja: "京畿" },
    name: { ko: "경기도", en: "Gyeonggi Province", ja: "京畿道" },
    foods: [
      f("수원 왕갈비", "Suwon Wanggalbi (Giant Beef Ribs)", "水原のワンカルビ", "🍖"),
      f("의정부 부대찌개", "Uijeongbu Budae-jjigae (Army Stew)", "議政府のプデチゲ", "🍲"),
      f("포천 이동갈비", "Pocheon Idong Galbi", "抱川のイドンカルビ", "🥩"),
      f("이천 쌀밥 정식", "Icheon Rice Set Meal", "利川のお米定食", "🍚"),
    ],
  },
  {
    id: "강원",
    short: { ko: "강원", en: "Gangwon", ja: "江原" },
    name: { ko: "강원특별자치도", en: "Gangwon Province", ja: "江原特別自治道" },
    foods: [
      f("춘천 닭갈비", "Chuncheon Dakgalbi", "春川のタッカルビ", "🍗"),
      f("춘천 막국수", "Chuncheon Makguksu", "春川のマッククス", "🍜"),
      f("강릉 초당순두부", "Gangneung Chodang Soft Tofu", "江陵の草堂スンドゥブ", "🥣"),
      f("속초 오징어순대", "Sokcho Stuffed Squid (Ojingeo Sundae)", "束草のイカスンデ", "🦑"),
    ],
  },
  {
    id: "충북",
    short: { ko: "충북", en: "Chungbuk", ja: "忠北" },
    name: { ko: "충청북도", en: "North Chungcheong Province", ja: "忠清北道" },
    foods: [
      f("청주 삼겹살", "Cheongju Pork Belly", "清州のサムギョプサル", "🥓"),
      f("충주 올갱이국", "Chungju Olgaengi-guk (Marsh Snail Soup)", "忠州のオルケンイクッ（タニシ汁）", "🍲"),
      f("단양 마늘떡갈비", "Danyang Garlic Tteokgalbi", "丹陽のニンニクトッカルビ", "🧄"),
    ],
  },
  {
    id: "충남",
    short: { ko: "충남", en: "Chungnam", ja: "忠南" },
    name: { ko: "충청남도", en: "South Chungcheong Province", ja: "忠清南道" },
    foods: [
      f("병천순대", "Byeongcheon Sundae", "並川のスンデ", "🌭"),
      f("서산 게국지", "Seosan Gegukji (Crab Kimchi Stew)", "瑞山のケグッチ", "🦀"),
      f("천안 호두과자", "Cheonan Walnut Cakes", "天安のくるみ菓子", "🌰"),
    ],
  },
  {
    id: "전북",
    short: { ko: "전북", en: "Jeonbuk", ja: "全北" },
    name: { ko: "전북특별자치도", en: "Jeonbuk Province", ja: "全北特別自治道" },
    foods: [
      f("전주비빔밥", "Jeonju Bibimbap", "全州ビビンバ", "🍚"),
      f("전주 콩나물국밥", "Jeonju Bean Sprout Rice Soup", "全州の豆もやしクッパ", "🍲"),
      f("군산 짬뽕", "Gunsan Jjamppong", "群山のチャンポン", "🌶️"),
      f("남원 추어탕", "Namwon Loach Soup (Chueotang)", "南原のチュオタン", "🐟"),
    ],
  },
  {
    id: "전남",
    short: { ko: "전남", en: "Jeonnam", ja: "全南" },
    name: { ko: "전라남도", en: "South Jeolla Province", ja: "全羅南道" },
    foods: [
      f("여수 게장백반", "Yeosu Marinated Crab Set Meal", "麗水のケジャン定食", "🦀"),
      f("목포 낙지탕탕이", "Mokpo Nakji Tangtangi (Chopped Live Octopus)", "木浦のナクチタンタンイ", "🐙"),
      f("벌교 꼬막정식", "Beolgyo Cockle Set Meal", "筏橋の赤貝定食", "🐚"),
      f("나주곰탕", "Naju Gomtang (Beef Soup)", "羅州コムタン", "🍲"),
    ],
  },
  {
    id: "경북",
    short: { ko: "경북", en: "Gyeongbuk", ja: "慶北" },
    name: { ko: "경상북도", en: "North Gyeongsang Province", ja: "慶尚北道" },
    foods: [
      f("안동찜닭", "Andong Jjimdak (Braised Chicken)", "安東チムタク", "🍗"),
      f("영덕 대게", "Yeongdeok Snow Crab", "盈徳のズワイガニ", "🦀"),
      f("포항 물회", "Pohang Mulhoe (Cold Raw Fish Soup)", "浦項のムルフェ", "🐟"),
      f("경주 황남빵", "Gyeongju Hwangnam Bread", "慶州の皇南パン", "🍞"),
    ],
  },
  {
    id: "경남",
    short: { ko: "경남", en: "Gyeongnam", ja: "慶南" },
    name: { ko: "경상남도", en: "South Gyeongsang Province", ja: "慶尚南道" },
    foods: [
      f("진주냉면", "Jinju Cold Noodles", "晋州冷麺", "🍜"),
      f("통영 충무김밥", "Tongyeong Chungmu Gimbap", "統営の忠武キンパ", "🍙"),
      f("마산 아귀찜", "Masan Spicy Braised Monkfish", "馬山のアグチム", "🌶️"),
      f("거제 멍게비빔밥", "Geoje Sea Squirt Bibimbap", "巨済のホヤビビンバ", "🍚"),
    ],
  },
  {
    id: "제주",
    short: { ko: "제주", en: "Jeju", ja: "済州" },
    name: { ko: "제주특별자치도", en: "Jeju Island", ja: "済州特別自治道" },
    foods: [
      f("제주 흑돼지", "Jeju Black Pork", "済州の黒豚", "🐷"),
      f("고기국수", "Gogi Guksu (Pork Noodle Soup)", "コギグクス", "🍜"),
      f("갈치조림", "Braised Hairtail Fish", "太刀魚の煮付け", "🐟"),
      f("몸국", "Momguk (Seaweed Pork Soup)", "モムクッ", "🍲"),
    ],
  },
];
