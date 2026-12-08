import { InfoPage, infoMetadata } from "../../_components/InfoPage";
import { ACTIVITIES, CAFES, COST_RULES, STAYS } from "../../trip";
import { regionDistanceKm } from "../../regions";

export function generateMetadata() {
  return infoMetadata(
    "page.cost",
    "/trip/cost",
    "여행 룰렛 일정표에 나오는 숙박·식비·관광·교통비를 어떤 기준으로 어림잡는지 공개합니다.",
  );
}

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

function range(list: number[]) {
  const nums = list.filter((n) => n > 0);
  return nums.length ? `${won(Math.min(...nums))} ~ ${won(Math.max(...nums))}` : "0원";
}

/** 서울→부산 기차·버스 2명 왕복 예시. 화면의 계산과 같은 식을 쓴다. */
function busanExample() {
  const straight = regionDistanceKm("서울", "부산") ?? 0;
  const km = Math.round(straight * COST_RULES.roadFactor);
  const perPerson = km * 2 * COST_RULES.transitWonPerKm + COST_RULES.localTransitPerDay * 2;
  return { km, perPerson: Math.round(perPerson / 1000) * 1000 };
}

/** 여행 룰렛 경비 계산 기준. 숫자는 코드의 값을 그대로 읽어서, 계산이 바뀌면 이 페이지도 같이 바뀐다. */
export default function TripCostPage() {
  const r = COST_RULES;
  const ex = busanExample();
  return (
    <InfoPage
      titleKey="page.cost"
      updated="2026-12-08"
      blocks={[
        {
          p: "여행 룰렛 일정표 맨 위의 '한눈에 보는 여행 경비'는 숙박, 식비, 관광·카페, 교통비를 더한 어림값입니다. 실제 예약 가격을 불러오는 것이 아니라 평균적인 요금과 거리로 계산합니다. 예산을 잡는 출발점으로 쓰시고, 예약 전에는 실제 요금을 꼭 확인해 주세요.",
        },
        { h: "숙박" },
        {
          p: "숙소는 1박에 방(또는 자리) 하나 값으로 잡고, 일행이 몇 개를 써야 하는지 세어 나눕니다. 예를 들어 호텔은 한 방에 2명이라 4명이면 방 2개 값입니다.",
        },
        { ul: STAYS.map((s) => `${s.emoji} ${s.label.ko}: 1박 ${won(s.perUnit)} (한 곳에 ${s.cap}명)`) },
        { h: "식비" },
        {
          p: `지역 대표 음식은 가게마다 값이 크게 달라 한 끼 1인 ${won(r.localMealCost)}으로 잡습니다. 한식·중식·일식·양식을 고르면 메뉴 도감에 적힌 메뉴별 1인 예상 가격을 씁니다.`,
        },
        { h: "관광·카페" },
        {
          ul: [
            `할 일(관광·체험·액티비티): 1인 ${range(ACTIVITIES.map((a) => a.cost))}. 산책이나 해변처럼 무료인 곳은 0원입니다.`,
            `카페: 1인 ${range(CAFES.map((c) => c.cost))}`,
          ],
        },
        { h: "교통비" },
        {
          p: `출발 지역을 고르면 왕복 교통비를 더합니다. 지역 사이 거리는 시·도 중심 사이의 직선거리에 ${r.roadFactor}을 곱해 실제 길 거리로 어림잡습니다.`,
        },
        {
          ul: [
            `자동차: 1km에 ${won(r.carWonPerKm)}(기름값과 고속도로 통행료)을 차 한 대 기준으로 계산합니다. ${r.carSeats}명까지 한 대로 보고, 더 많으면 차를 늘립니다. 여행지에서 하루 ${r.localCarKmPerDay}km를 돌아다니는 값도 더합니다.`,
            `기차·버스: 1인 1km에 ${won(r.transitWonPerKm)}으로 계산합니다. KTX는 더 비싸고 고속버스는 더 싸서 중간값으로 잡았습니다. 여행지 안에서 버스·택시비로 하루 1인 ${won(r.localTransitPerDay)}을 더합니다.`,
            `제주: 비행기 왕복 1인 ${won(r.jejuFlight)}으로 잡습니다. 자동차를 고르면 렌터카 하루 ${won(r.jejuRentalPerDay)}과 기름값을, 기차·버스를 고르면 현지 대중교통비를 더합니다.`,
            "출발 지역과 여행 지역이 같으면 오가는 거리는 빼고, 현지에서 다니는 값만 넣습니다.",
          ],
        },
        {
          tip: `예시: 서울에서 부산까지 기차·버스로 1박 2일이면 길 거리 약 ${ex.km}km, 1인 왕복 약 ${won(ex.perPerson)}(현지 교통비 포함)으로 계산됩니다. 실제 KTX 왕복 요금과 비슷한 수준입니다.`,
        },
        { h: "아이와 함께라면" },
        {
          p: "만 4세 미만은 무료, 만 13세 미만은 어른의 절반, 그 이상은 어른과 같게 셉니다. 숙박·식비·관광·교통비(자동차는 차 대수 기준이라 제외) 모두 이 비율로 계산합니다.",
        },
        { h: "계산에 넣지 않는 것" },
        {
          ul: [
            "성수기·주말 요금 차이, 할인과 쿠폰",
            "술값, 기념품, 주차비 같은 개인 지출",
            "공항·역까지 가는 교통비",
          ],
        },
        {
          p: "계산이 실제와 크게 다르다고 느끼시면 화면 오른쪽 아래 💬 문의로 알려 주세요. 기준을 다시 살펴보겠습니다.",
        },
      ]}
    />
  );
}
