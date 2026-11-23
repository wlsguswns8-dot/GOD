import type { Category, PriceRange, Situation } from "./menus";
import type { MessageKey } from "./i18n";

/* 화면과 서버가 같은 규칙으로 검사하도록 여기 한곳에 둔다. 검사 결과는 문구 키로 돌려주고 각자 언어로 바꾼다. */

export const ADMIN_USERNAME = "admin";

export function normalizeUsername(raw: string) {
  return raw.trim().toLowerCase();
}

export function normalizeNickname(raw: string) {
  return raw.trim();
}

/** 문제가 있으면 안내 문구 키를, 괜찮으면 null을 돌려준다. */
export function usernameError(username: string): MessageKey | null {
  if (!/^[a-z0-9_]{4,20}$/.test(username)) return "err.username";
  if (username === ADMIN_USERNAME) return "err.usernameReserved";
  return null;
}

export function nicknameError(nickname: string): MessageKey | null {
  if (nickname.length < 2 || nickname.length > 12) return "err.nicknameLength";
  if (/\s/.test(nickname)) return "err.nicknameSpace";
  return null;
}

export function passwordError(password: string): MessageKey | null {
  if (password.length < 6 || password.length > 64) return "err.password";
  return null;
}

export function normalizeEmail(raw: string) {
  return raw.trim().toLowerCase();
}

export function emailError(email: string): MessageKey | null {
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "err.email";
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
  /** 인증샷을 올려 받은 보너스 룰렛 횟수. 날짜가 바뀌어도 남고, 무료 횟수를 다 쓴 뒤에 쓴다. */
  bonus: number;
};

export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };
