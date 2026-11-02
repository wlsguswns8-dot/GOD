"use server";

import {
  CATEGORIES,
  CHARGE_AMOUNT,
  FREE_ROLLS,
  MAX_PAID_ROLLS,
  PAID_ROLL_COST,
  PRICE_RANGES,
  SITUATIONS,
  STARVE_BONUS,
  STARVE_CHANCE,
  filterMenus,
  type Category,
  type PriceRange,
  type Situation,
} from "../menus";
import type { Wallet } from "../account";
import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";
import { loadWallet, saveWallet } from "../_lib/wallet";
import { serverT } from "../_lib/lang";

export type SpinResult =
  | { ok: true; wallet: Wallet; starve: true }
  | { ok: true; wallet: Wallet; starve: false; menuName: string }
  | { ok: false; wallet: Wallet | null; reason: "payment" | "soldOut" | "invalid" | "auth"; message: string };

export type ChargeResult = { ok: boolean; wallet: Wallet | null; message?: string };

function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * 룰렛 한 번. 횟수·크래딧 차감, 결과 뽑기, 기록 저장을 서버에서 한 번에 처리해서
 * 브라우저를 조작해도 횟수를 늘리거나 결과를 고를 수 없게 한다.
 */
export async function spinRoll(input: {
  range: PriceRange;
  situation: Situation;
  category: Category | "전체";
  /** 직전 당첨 메뉴. 연속으로 같은 메뉴가 나오지 않게 뺀다. */
  exclude: string | null;
}): Promise<SpinResult> {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return { ok: false, wallet: null, reason: "auth", message: await serverT("err.relogin") };

  // 서버 액션은 누구나 직접 호출할 수 있으므로 값을 다시 검사한다.
  const valid =
    PRICE_RANGES.some((r) => r.id === input.range) &&
    SITUATIONS.some((s) => s.id === input.situation) &&
    (input.category === "전체" || CATEGORIES.includes(input.category));
  const pool = valid ? filterMenus(input.range, input.situation, input.category) : [];
  if (pool.length === 0) return { ok: false, wallet: null, reason: "invalid", message: await serverT("err.noMenu") };

  const [soldOutMsg, noCreditsMsg] = await Promise.all([serverT("err.soldOut"), serverT("err.noCredits")]);
  const sql = await db();
  return sql.begin(async (tx): Promise<SpinResult> => {
    const wallet = await loadWallet(tx, viewer.id, true);
    const next = { ...wallet };
    if (wallet.freeUsed < FREE_ROLLS) {
      next.freeUsed += 1;
    } else if (wallet.paidUsed >= MAX_PAID_ROLLS) {
      return { ok: false, wallet, reason: "soldOut", message: soldOutMsg };
    } else if (wallet.credits < PAID_ROLL_COST) {
      return { ok: false, wallet, reason: "payment", message: noCreditsMsg };
    } else {
      next.paidUsed += 1;
      next.credits -= PAID_ROLL_COST;
    }

    const starve = Math.random() < STARVE_CHANCE;
    if (starve) next.credits += STARVE_BONUS;
    const candidates = pool.length > 1 ? pool.filter((m) => m.name !== input.exclude) : pool;
    const winner = pickRandom(candidates);

    await saveWallet(tx, viewer.id, next);
    await tx`
      insert into rolls (user_id, name, category, price, situation, price_range, starve)
      values (${viewer.id}, ${starve ? "굶는다" : winner.name}, ${starve ? null : winner.category},
              ${starve ? 0 : winner.price}, ${input.situation}, ${input.range}, ${starve})`;

    return starve ? { ok: true, wallet: next, starve: true } : { ok: true, wallet: next, starve: false, menuName: winner.name };
  });
}

/** 모의 결제로 크래딧을 충전한다. 실제 결제대행사를 붙일 때는 여기서 결제 승인을 확인한 뒤 충전한다. */
export async function chargeCredits(): Promise<ChargeResult> {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return { ok: false, wallet: null, message: await serverT("err.relogin") };

  const limitMsg = await serverT("err.chargeLimit");
  const sql = await db();
  return sql.begin(async (tx): Promise<ChargeResult> => {
    const wallet = await loadWallet(tx, viewer.id, true);
    if (wallet.charges >= MAX_PAID_ROLLS) return { ok: false, wallet, message: limitMsg };
    const next = { ...wallet, charges: wallet.charges + 1, credits: wallet.credits + CHARGE_AMOUNT };
    await saveWallet(tx, viewer.id, next);
    return { ok: true, wallet: next };
  });
}

export async function clearMyRolls() {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return;
  const sql = await db();
  await sql`delete from rolls where user_id = ${viewer.id}`;
}
