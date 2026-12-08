import type { Metadata } from "next";
import Link from "next/link";
import { kstDay } from "../regions";
import { translate } from "../i18n";
import { getLang } from "../_lib/lang";
import { getViewer } from "../_lib/session";
import { listTrips, type SavedTrip } from "../_lib/trips";
import { BoardShell } from "../board/BoardShell";
import { tx } from "../trip-text";
import { TripPlanner } from "./TripPlanner";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: `${tx(lang, "title").replace(/^\S+\s/, "")} | ${translate(lang, "site.name")}`,
    description:
      "여행 기간, 인원, 예산만 고르면 룰렛이 지역, 할 일, 숙소, 음식을 정하고 날짜별 일정표와 예상 경비까지 짜 줍니다.",
    alternates: { canonical: "/trip" },
  };
}

export default async function TripPage({ searchParams }: PageProps<"/trip">) {
  const [lang, viewer, params] = await Promise.all([getLang(), getViewer(), searchParams]);
  const loggedIn = viewer?.kind === "user";
  let trips: SavedTrip[] = [];
  if (viewer?.kind === "user") {
    try {
      trips = await listTrips(viewer.id);
    } catch (e) {
      console.error("저장한 여행 불러오기 실패", e);
    }
  }
  const code = typeof params.p === "string" ? params.p : undefined;
  const presetRegion = typeof params.region === "string" ? params.region : undefined;

  return (
    <BoardShell back={{ href: "/", label: `← ${translate(lang, "nav.home")}` }}>
      <h2 className="mt-3 font-display text-3xl">{tx(lang, "title")}</h2>
      <p className="mt-1 font-hand text-2xl leading-tight break-keep text-bulb">{tx(lang, "lead")}</p>
      <Link href="/trip/board" className="mt-2 inline-block text-sm font-semibold text-bulb underline underline-offset-4">
        🗺️ {tx(lang, "boardLink")} →
      </Link>
      <TripPlanner today={kstDay()} loggedIn={loggedIn} initialTrips={trips} initialCode={code} initialRegion={presetRegion} />

      {/* 처음 온 사람과 검색엔진을 위한 사용 설명. 화면을 쓰는 데는 없어도 된다. */}
      <section lang="ko" className="mt-10 border-t border-chalk/15 pt-6 text-sm leading-7 text-chalk/75 break-keep">
        <h3 className="font-display text-xl text-chalk">여행 룰렛은 이렇게 써요</h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>당일치기부터 3박 4일까지 기간과 출발일, 연령대, 인원, 예산을 고릅니다.</li>
          <li>
            연령대마다 다른 핫플레이스가 나옵니다. 10대는 놀이공원·방탈출, 20대는 팝업스토어·루프탑, 30대는 소품샵·복합문화공간, 40대
            이상은 케이블카·드라이브 코스 같은 곳입니다.
          </li>
          <li>
            &lsquo;아이와 함께&rsquo;를 켜면 어른과 아이 수를 따로 적고 아이마다 나이를 고릅니다. 어린아이는 키즈카페·동물원, 큰 아이는
            과학관·워터파크처럼 나이에 맞는 곳이 나오고, 늦은 밤 일정과 아이와 묵기 어려운 숙소는 빠집니다. 아이 요금도 나이에 맞춰 계산합니다.
          </li>
          <li>17개 시·도가 담긴 룰렛을 돌려 갈 곳을 정합니다. 가고 싶은 곳이 있으면 직접 골라도 됩니다.</li>
          <li>
            관광명소, 자연경관, 문화시설, 액티비티 같은 할 일을 룰렛으로 정하고, 1박 이상이면 호텔·펜션·게스트하우스와 캠핑장·글램핑·차박을
            섞은 룰렛으로 잘 곳을 정합니다.
          </li>
          <li>마지막으로 그 지역 대표 음식이나 고른 종류의 메뉴로 음식 룰렛을 돌립니다.</li>
          <li>룰렛 결과로 날짜별 일정표가 시간순으로 채워집니다. 칸마다 다시 뽑기, 순서 바꾸기, 머무는 시간 바꾸기, 빼기와 넣기가 됩니다.</li>
        </ol>
        <p className="mt-3">
          예산과 인원에 맞지 않는 숙소나 활동은 룰렛에서 미리 뺍니다. 예를 들어 단체 여행에는 모텔과 차박이 나오지 않고, 알뜰 예산에는 비싼 액티비티가
          빠집니다. 예상 경비는 숙박·식비·관광비를 대략적인 평균값으로 더하고, 출발 지역과 이동 수단(자동차, 기차·버스)을 고르면 거리로 어림잡은 왕복 교통비까지 넣어 일행 합계와 어른 1인 몫을 보여 줍니다. 제주처럼 바다를 건너야 하면 항공권 값으로 계산합니다. 일정의 이름을 누르면 지도에서 그 지역의 실제 장소를 찾아볼
          수 있습니다.
        </p>
        <p className="mt-3">
          완성한 일정은 링크로 복사해 같이 가는 사람에게 보낼 수 있고, 로그인하면 &lsquo;내 여행&rsquo;에 저장해 두었다가 다시 열어 고칠 수 있습니다. 다른 사람에게 보여 주고 싶은 일정은 여행 룰렛 게시판에 올릴 수 있습니다.
        </p>
        <p className="mt-3">
          공유 링크를 받은 사람은 일정의 칸마다 👍·👎를 눌러 의견을 남길 수 있어서, 같이 갈 사람들과 어디를 빼고 어디를 넣을지 정하기 쉽습니다. 해산물·매운 음식·밀가루처럼 못 먹는 음식은 &lsquo;못 먹는 음식 빼기&rsquo;에서 골라 두면 음식 룰렛과 일정표에 나오지 않습니다.
        </p>
      </section>
    </BoardShell>
  );
}
