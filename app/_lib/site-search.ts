import "server-only";
import {
  CATEGORY_LABEL,
  CHARGE_AMOUNT,
  FREE_ROLLS,
  MAX_PAID_ROLLS,
  MENUS,
  PAID_ROLL_COST,
  PRICE_RANGES,
  SITUATIONS,
  STARVE_BONUS,
  STARVE_CHANCE,
} from "../menus";
import { REGIONS } from "../regions";
import { won } from "../format";

/** AI 상담원이 search_posts 로 찾는 사이트 글 한 편 */
type Post = { kind: "안내" | "메뉴" | "지역음식"; title: string; body: string };

// 사이트 이용 안내. 숫자는 menus.ts 의 실제 설정값에서 가져와서 설정을 바꾸면 안내도 같이 바뀐다.
const GUIDES: Post[] = [
  {
    kind: "안내",
    title: "이 사이트는 무엇인가요",
    body: "오늘 저녁 뭐 먹지는 메뉴를 못 고를 때 룰렛이 대신 골라주는 사이트입니다. 가격대 → 상황 → 룰렛 순서로 고르면 한식·중식·양식·일식·패스트푸드·분식·아시안·디저트 중에서 메뉴를 하나 뽑아줍니다. 한국어·영어·일본어를 지원하고, 외국어 화면에서는 식당에서 보여줄 수 있게 한국어 메뉴 이름도 함께 보여줍니다.",
  },
  {
    kind: "안내",
    title: "룰렛 횟수와 비용",
    body: `하루 무료 ${FREE_ROLLS}회, 이후 1회당 ${won(PAID_ROLL_COST)} 크래딧으로 최대 ${MAX_PAID_ROLLS}회 더 돌릴 수 있습니다. 횟수는 매일 한국시간 자정에 다시 채워지고 남은 크래딧은 유지됩니다.`,
  },
  {
    kind: "안내",
    title: "크래딧 충전",
    body: `크래딧은 한 번에 ${won(CHARGE_AMOUNT)}씩 하루 최대 ${MAX_PAID_ROLLS}번 충전할 수 있습니다. 지금 결제는 테스트용 모의 결제라 실제로 돈이 나가지 않습니다.`,
  },
  {
    kind: "안내",
    title: "굶는다",
    body: `룰렛을 돌리면 ${Math.round(STARVE_CHANCE * 100)}% 확률로 "굶는다"가 나옵니다. 굶는다가 나오면 보너스 ${won(STARVE_BONUS)} 크래딧을 드립니다.`,
  },
  {
    kind: "안내",
    title: "도파민 모드",
    body: "첫 단계의 도파민 버튼을 누르면 전국 지역 룰렛이 돌아가 지역 하나와 그 지역 대표 음식을 뽑아줍니다. 무료 횟수는 쓰지 않습니다. 일반 룰렛처럼 뽑힌 음식은 인증 대기가 되고, 먹고 인증샷을 올리면 인증 게시판에 올라갑니다.",
  },
  {
    kind: "안내",
    title: "인증샷과 인증 게시판",
    body: "룰렛(일반·도파민)에서 음식이 나오면 '인증 대기'가 됩니다. 먹고 나서 사진, 가게 이름, 지역, 별점, 후기를 올리면 인증 게시판에 공유됩니다. 인증하거나 '안 먹었어요(넘기기)'를 눌러야 다음 룰렛을 돌릴 수 있고, 결과가 마음에 안 들면 '이 메뉴 넘기고 다시 돌리기'를 누르면 됩니다. 굶는다는 인증할 필요가 없습니다. 게시판은 로그인 없이 볼 수 있고, 음식·가게·지역으로 검색할 수 있습니다. 좋아요·댓글·신고는 로그인해야 쓸 수 있고, 내 글과 내 댓글은 지울 수 있습니다. 여러 명이 신고한 글은 자동으로 숨겨지고 운영자가 확인합니다.",
  },
  {
    kind: "안내",
    title: "가격대와 상황",
    body: `가격대: ${PRICE_RANGES.map((r) => r.label.ko).join(", ")} (모두 1인 기준 예상 가격). 상황: ${SITUATIONS.map((s) => s.label.ko).join(", ")}.`,
  },
  {
    kind: "안내",
    title: "회원가입과 로그인, 룰렛 기록",
    body: "룰렛은 회원가입 후 로그인해야 쓸 수 있습니다. 아이디는 영문 소문자·숫자·밑줄 4~20자, 닉네임은 2~12자, 비밀번호는 6자 이상이고 비밀번호 찾기용 이메일을 받습니다. 돌린 룰렛 기록은 회원별로 저장되고 '내 룰렛 기록 보기'에서 확인하거나 지울 수 있습니다.",
  },
  {
    kind: "안내",
    title: "비밀번호 찾기와 이메일 등록",
    body: "로그인 화면의 '비밀번호를 잊으셨나요?'에서 아이디나 이메일을 적으면 비밀번호 재설정 링크를 메일로 보내 드립니다. 링크는 30분 동안만 쓸 수 있고, 비밀번호를 바꾸면 다른 기기의 로그인은 모두 풀립니다. 메일이 안 오면 스팸함을 확인해 주세요. 이메일 없이 가입한 예전 회원은 로그인한 뒤 화면 위 '내 정보'에서 이메일을 등록해야 비밀번호를 찾을 수 있습니다. 이메일을 등록하지 않은 채 비밀번호를 잊었다면 문의를 남겨 주세요.",
  },
  {
    kind: "안내",
    title: "언어 바꾸기",
    body: "화면 오른쪽 위 언어 버튼에서 한국어, English, 日本語 중에 고를 수 있습니다. 고른 언어는 다음 방문에도 유지됩니다.",
  },
  {
    kind: "안내",
    title: "근처 식당 찾기",
    body: "룰렛 결과 아래 링크를 누르면 그 메뉴를 지도에서 검색합니다. 한국어 화면은 네이버 지도, 영어·일본어 화면은 구글 지도로 열립니다.",
  },
];

const MENU_POSTS: Post[] = MENUS.map((m) => ({
  kind: "메뉴",
  title: m.name,
  body: `${m.label.en} / ${m.label.ja} · ${CATEGORY_LABEL[m.category].ko} · 1인 약 ${won(m.price)}원 · 상황: ${m.situations.join(", ")}`,
}));

const REGION_POSTS: Post[] = REGIONS.flatMap((r) =>
  r.foods.map((f) => ({
    kind: "지역음식" as const,
    title: `${r.name.ko} ${f.name.ko}`,
    body: `${r.name.en} ${f.name.en} / ${r.name.ja} ${f.name.ja} · 도파민 모드에서 나올 수 있는 지역 음식`,
  })),
);

const POSTS = [...GUIDES, ...MENU_POSTS, ...REGION_POSTS];
const MAX_RESULTS = 8;

/** 검색어를 단어로 나눠 제목·본문에 들어 있는 단어 수로 점수를 매긴다. 제목에 있으면 더 높게 친다. */
export function searchPosts(query: string): Post[] {
  const words = query
    .toLowerCase()
    .split(/[\s,.?!·/]+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return [];

  return POSTS.map((p) => {
    const title = p.title.toLowerCase();
    const body = p.body.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (title.includes(w)) score += 3;
      else if (body.includes(w)) score += 1;
    }
    return { p, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS)
    .map((x) => x.p);
}
