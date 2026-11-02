import type { Category, PriceRange, Situation } from "./menus";

/* 화면과 서버가 같은 규칙으로 검사하도록 여기 한곳에 둔다. */

export const ADMIN_USERNAME = "admin";

export function normalizeUsername(raw: string) {
  return raw.trim().toLowerCase();
}

export function normalizeNickname(raw: string) {
  return raw.trim();
}

/** 문제가 있으면 안내 문구를, 괜찮으면 null을 돌려준다. */
export function usernameError(username: string) {
  if (!/^[a-z0-9_]{4,20}$/.test(username)) return "아이디는 영문 소문자, 숫자, _ 로 4~20자여야 해요.";
  if (username === ADMIN_USERNAME) return "사용할 수 없는 아이디예요.";
  return null;
}

export function nicknameError(nickname: string) {
  if (nickname.length < 2 || nickname.length > 12) return "닉네임은 2~12자여야 해요.";
  if (/\s/.test(nickname)) return "닉네임에는 띄어쓰기를 쓸 수 없어요.";
  return null;
}

export function passwordError(password: string) {
  if (password.length < 6 || password.length > 64) return "비밀번호는 6~64자여야 해요.";
  return null;
}

export type HistoryEntry = {
  at: number;
  name: string;
  category: Category | null;
  price: number;
  situation: Situation;
  range: PriceRange;
  starve: boolean;
};

/** 회원별 오늘의 룰렛 횟수와 크래딧. 횟수는 한국시간 자정마다 0으로 돌아가고 크래딧은 남는다. */
export type Wallet = {
  freeUsed: number;
  paidUsed: number;
  charges: number;
  credits: number;
};

export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };
