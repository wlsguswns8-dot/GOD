export type Region = {
  /** 룰렛 칸에 들어가는 짧은 이름 */
  id: string;
  /** 결과 화면에 보여줄 이름 */
  name: string;
  foods: { name: string; emoji: string }[];
};

export const REGIONS: Region[] = [
  {
    id: "서울",
    name: "서울특별시",
    foods: [
      { name: "장충동 족발", emoji: "🍖" },
      { name: "신당동 떡볶이", emoji: "🌶️" },
      { name: "광장시장 빈대떡", emoji: "🥞" },
      { name: "을지로 평양냉면", emoji: "🍜" },
    ],
  },
  {
    id: "부산",
    name: "부산광역시",
    foods: [
      { name: "돼지국밥", emoji: "🍲" },
      { name: "밀면", emoji: "🍜" },
      { name: "씨앗호떡", emoji: "🥮" },
      { name: "부산 어묵", emoji: "🍢" },
    ],
  },
  {
    id: "대구",
    name: "대구광역시",
    foods: [
      { name: "막창구이", emoji: "🔥" },
      { name: "납작만두", emoji: "🥟" },
      { name: "동인동 찜갈비", emoji: "🌶️" },
      { name: "뭉티기", emoji: "🥩" },
    ],
  },
  {
    id: "인천",
    name: "인천광역시",
    foods: [
      { name: "차이나타운 짜장면", emoji: "🍜" },
      { name: "신포 닭강정", emoji: "🍗" },
      { name: "쫄면", emoji: "🍝" },
    ],
  },
  {
    id: "광주",
    name: "광주광역시",
    foods: [
      { name: "상추튀김", emoji: "🥬" },
      { name: "송정 떡갈비", emoji: "🍖" },
      { name: "육전", emoji: "🥩" },
      { name: "오리탕", emoji: "🦆" },
    ],
  },
  {
    id: "대전",
    name: "대전광역시",
    foods: [
      { name: "대전 칼국수", emoji: "🍜" },
      { name: "두부두루치기", emoji: "🌶️" },
      { name: "튀김소보로", emoji: "🍞" },
    ],
  },
  {
    id: "울산",
    name: "울산광역시",
    foods: [
      { name: "언양불고기", emoji: "🥩" },
      { name: "울산 물회", emoji: "🐟" },
      { name: "장어구이", emoji: "🔥" },
    ],
  },
  {
    id: "세종",
    name: "세종특별자치시",
    foods: [
      { name: "조치원 복숭아 빙수", emoji: "🍑" },
      { name: "세종 두부전골", emoji: "🍲" },
      { name: "조치원 국밥", emoji: "🍚" },
    ],
  },
  {
    id: "경기",
    name: "경기도",
    foods: [
      { name: "수원 왕갈비", emoji: "🍖" },
      { name: "의정부 부대찌개", emoji: "🍲" },
      { name: "포천 이동갈비", emoji: "🥩" },
      { name: "이천 쌀밥 정식", emoji: "🍚" },
    ],
  },
  {
    id: "강원",
    name: "강원특별자치도",
    foods: [
      { name: "춘천 닭갈비", emoji: "🍗" },
      { name: "춘천 막국수", emoji: "🍜" },
      { name: "강릉 초당순두부", emoji: "🥣" },
      { name: "속초 오징어순대", emoji: "🦑" },
    ],
  },
  {
    id: "충북",
    name: "충청북도",
    foods: [
      { name: "청주 삼겹살", emoji: "🥓" },
      { name: "충주 올갱이국", emoji: "🍲" },
      { name: "단양 마늘떡갈비", emoji: "🧄" },
    ],
  },
  {
    id: "충남",
    name: "충청남도",
    foods: [
      { name: "병천순대", emoji: "🌭" },
      { name: "서산 게국지", emoji: "🦀" },
      { name: "천안 호두과자", emoji: "🌰" },
    ],
  },
  {
    id: "전북",
    name: "전북특별자치도",
    foods: [
      { name: "전주비빔밥", emoji: "🍚" },
      { name: "전주 콩나물국밥", emoji: "🍲" },
      { name: "군산 짬뽕", emoji: "🌶️" },
      { name: "남원 추어탕", emoji: "🐟" },
    ],
  },
  {
    id: "전남",
    name: "전라남도",
    foods: [
      { name: "여수 게장백반", emoji: "🦀" },
      { name: "목포 낙지탕탕이", emoji: "🐙" },
      { name: "벌교 꼬막정식", emoji: "🐚" },
      { name: "나주곰탕", emoji: "🍲" },
    ],
  },
  {
    id: "경북",
    name: "경상북도",
    foods: [
      { name: "안동찜닭", emoji: "🍗" },
      { name: "영덕 대게", emoji: "🦀" },
      { name: "포항 물회", emoji: "🐟" },
      { name: "경주 황남빵", emoji: "🍞" },
    ],
  },
  {
    id: "경남",
    name: "경상남도",
    foods: [
      { name: "진주냉면", emoji: "🍜" },
      { name: "통영 충무김밥", emoji: "🍙" },
      { name: "마산 아귀찜", emoji: "🌶️" },
      { name: "거제 멍게비빔밥", emoji: "🍚" },
    ],
  },
  {
    id: "제주",
    name: "제주특별자치도",
    foods: [
      { name: "제주 흑돼지", emoji: "🐷" },
      { name: "고기국수", emoji: "🍜" },
      { name: "갈치조림", emoji: "🐟" },
      { name: "몸국", emoji: "🍲" },
    ],
  },
];
