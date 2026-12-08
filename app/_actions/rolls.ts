"use server";

import {
  CATEGORIES,
  FREE_ROLLS,
  PRICE_RANGES,
  SITUATIONS,
  STARVE_BONUS_ROLLS,
  STARVE_CHANCE,
  filterMenus,
  type Category,
  type PriceRange,
  type Situation,
} from "../menus";
import type { Wallet } from "../account";
import type { Mission } from "../board";
import { DOPAMINE_DAILY, REGIONS, dailyDopamine, kstDay } from "../regions";
import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";
import { loadWallet, saveWallet } from "../_lib/wallet";
import { dopamineLeft, loadPendingMission, type Tx } from "../_lib/missions";
import { serverT } from "../_lib/lang";
import { cleanAvoid, withoutAvoided } from "../food-filter";

type PendingFailure = { ok: false; reason: "pending"; pending: Mission; message: string };

export type SpinResult =
  | { ok: true; wallet: Wallet; starve: true; mission: null }
  | { ok: true; wallet: Wallet; starve: false; menuName: string; mission: Mission }
  | (PendingFailure & { wallet: Wallet })
  | { ok: false; wallet: Wallet | null; reason: "soldOut" | "invalid" | "auth"; message: string };

export type DopamineResult =
  | { ok: true; region: string; food: string; mission: Mission; left: number }
  | PendingFailure
  | { ok: false; reason: "limit"; left: 0; message: string }
  | { ok: false; reason: "auth" | "error"; message: string };


function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * 인증 대기 중인 음식이 있으면 막는다. skip 으로 그 음식 번호를 넘기면 "안 먹었어요"로 처리하고 통과시킨다.
 * 막으면 대기 중인 음식을, 통과하면 null 을 돌려준다. 실제로 넘기는 처리는 commitSkip 에서 한다.
 */
async function checkPending(tx: Tx, userId: number, skip: number | null) {
  const pending = await loadPendingMission(tx, userId);
  return pending && pending.id !== skip ? pending : null;
}

async function commitSkip(tx: Tx, userId: number, skip: number | null) {
  if (skip === null) return;
  await tx`
    update missions set status = 'skipped', resolved_at = now()
    where id = ${skip} and user_id = ${userId} and status = 'pending'`;
}

async function insertMission(tx: Tx, userId: number, m: Omit<Mission, "id">, daily = false): Promise<Mission> {
  const [row] = await tx<{ id: number }[]>`
    insert into missions (user_id, source, menu_name, region, daily)
    values (${userId}, ${m.source}, ${m.menuName}, ${m.region}, ${daily})
    returning id`;
  return { id: row.id, ...m };
}

function skipId(v: unknown) {
  return Number.isInteger(v) ? (v as number) : null;
}

/**
 * 룰렛 한 번. 횟수(무료·보너스) 차감, 결과 뽑기, 기록 저장을 서버에서 한 번에 처리해서
 * 브라우저를 조작해도 횟수를 늘리거나 결과를 고를 수 없게 한다.
 */
export async function spinRoll(input: {
  range: PriceRange;
  situation: Situation;
  category: Category | "전체";
  /** 직전 당첨 메뉴. 연속으로 같은 메뉴가 나오지 않게 뺀다. */
  exclude: string | null;
  /** 인증 대기 중인 음식을 넘기고 돌릴 때 그 번호 */
  skip: number | null;
  /** 못 먹는 음식 (브라우저에 저장한 설정) */
  avoid?: unknown;
}): Promise<SpinResult> {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return { ok: false, wallet: null, reason: "auth", message: await serverT("err.relogin") };

  // 서버 액션은 누구나 직접 호출할 수 있으므로 값을 다시 검사한다.
  const valid =
    PRICE_RANGES.some((r) => r.id === input.range) &&
    SITUATIONS.some((s) => s.id === input.situation) &&
    (input.category === "전체" || CATEGORIES.includes(input.category));
  const avoid = cleanAvoid(input.avoid);
  const pool = valid
    ? withoutAvoided(filterMenus(input.range, input.situation, input.category), (m) => ({ ko: m.name, en: m.label.en }), avoid)
    : [];
  if (pool.length === 0) return { ok: false, wallet: null, reason: "invalid", message: await serverT("err.noMenu") };

  const [soldOutMsg, pendingMsg] = await Promise.all([serverT("err.soldOut"), serverT("err.pending")]);
  const skip = skipId(input.skip);
  const sql = await db();
  return sql.begin(async (tx): Promise<SpinResult> => {
    // 지갑 행을 먼저 잠가서 같은 회원의 룰렛이 동시에 두 번 처리되지 않게 한다.
    const wallet = await loadWallet(tx, viewer.id, true);
    const blocked = await checkPending(tx, viewer.id, skip);
    if (blocked) return { ok: false, wallet, reason: "pending", pending: blocked, message: pendingMsg };

    const next = { ...wallet };
    if (wallet.freeUsed < FREE_ROLLS) {
      next.freeUsed += 1;
    } else if (wallet.bonus > 0) {
      // 무료 횟수를 다 쓰면 인증샷으로 받은 보너스를 먼저 쓴다.
      next.bonus -= 1;
    } else {
      // 오늘 무료 횟수와 보너스를 다 썼다. 인증샷을 올리면 보너스가 생긴다.
      return { ok: false, wallet, reason: "soldOut", message: soldOutMsg };
    }

    const starve = Math.random() < STARVE_CHANCE;
    // 굶는다는 위로로 보너스 횟수를 준다.
    if (starve) next.bonus += STARVE_BONUS_ROLLS;
    const candidates = pool.length > 1 ? pool.filter((m) => m.name !== input.exclude) : pool;
    const winner = pickRandom(candidates);

    await commitSkip(tx, viewer.id, skip);
    await saveWallet(tx, viewer.id, next);
    await tx`
      insert into rolls (user_id, name, category, price, situation, price_range, starve)
      values (${viewer.id}, ${starve ? "굶는다" : winner.name}, ${starve ? null : winner.category},
              ${starve ? 0 : winner.price}, ${input.situation}, ${input.range}, ${starve})`;

    // 굶는다는 먹을 게 없으니 인증할 것도 없다.
    if (starve) return { ok: true, wallet: next, starve: true, mission: null };
    const mission = await insertMission(tx, viewer.id, { source: "roulette", menuName: winner.name, region: null });
    return { ok: true, wallet: next, starve: false, menuName: winner.name, mission };
  });
}

/**
 * 랜덤 맛 여행(도파민) 룰렛. 지역과 음식을 서버에서 뽑고 인증 대기로 남긴다.
 * 하루 DOPAMINE_DAILY 번까지. daily 면 오늘의 도파민(그날 모두 같은 결과)을 뽑고 횟수는 쓰지 않는다.
 * regions 를 주면 그 지역들(내 위치 근처) 안에서만 뽑는다.
 */
export async function spinDopamine(input: {
  skip: number | null;
  daily?: boolean;
  regions?: string[];
  /** 못 먹는 음식. 먹을 게 남는 지역과 음식에서만 뽑는다. */
  avoid?: unknown;
}): Promise<DopamineResult> {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return { ok: false, reason: "auth", message: await serverT("err.relogin") };

  const skip = skipId(input?.skip);
  const daily = input?.daily === true;
  // 브라우저가 보낸 지역 목록은 아는 지역만 남긴다. 하나도 없으면 전국.
  const asked = Array.isArray(input?.regions) ? input.regions : [];
  const allowed = REGIONS.filter((r) => asked.includes(r.id));
  const avoid = cleanAvoid(input?.avoid);
  const near = allowed.length > 0 ? allowed : REGIONS;
  const edible = near.filter((r) => withoutAvoided(r.foods, (f) => f.name, avoid).length > 0);
  const pool = edible.length > 0 ? edible : near;
  const [pendingMsg, limitMsg] = await Promise.all([
    serverT("err.pending"),
    serverT("dop.limitReached", { n: DOPAMINE_DAILY }),
  ]);
  try {
    const sql = await db();
    return await sql.begin(async (tx): Promise<DopamineResult> => {
      // 일반 룰렛과 같은 순서로 지갑 행을 잠가 동시에 두 번 뽑히지 않게 한다.
      await loadWallet(tx, viewer.id, true);
      const blocked = await checkPending(tx, viewer.id, skip);
      if (blocked) return { ok: false, reason: "pending", pending: blocked, message: pendingMsg };

      const left = await dopamineLeft(tx, viewer.id);
      if (!daily && left <= 0) return { ok: false, reason: "limit", left: 0, message: limitMsg };

      const today = daily ? dailyDopamine(kstDay()) : null;
      const region = today?.region ?? pickRandom(pool);
      const foods = withoutAvoided(region.foods, (f) => f.name, avoid);
      const food = today?.food ?? pickRandom(foods.length > 0 ? foods : region.foods);
      await commitSkip(tx, viewer.id, skip);
      const mission = await insertMission(
        tx,
        viewer.id,
        { source: "dopamine", menuName: food.name.ko, region: region.id },
        daily,
      );
      return { ok: true, region: region.id, food: food.name.ko, mission, left: daily ? left : left - 1 };
    });
  } catch (e) {
    console.error("도파민 룰렛 실패", e);
    return { ok: false, reason: "error", message: await serverT("err.server") };
  }
}

/** 인증 대기 중인 음식을 "안 먹었어요"로 넘긴다. */
export async function skipMission(id: number): Promise<{ ok: boolean }> {
  const viewer = await getViewer();
  if (viewer?.kind !== "user" || !Number.isInteger(id)) return { ok: false };
  const sql = await db();
  await commitSkip(sql, viewer.id, id);
  return { ok: true };
}


export async function clearMyRolls() {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return;
  const sql = await db();
  await sql`delete from rolls where user_id = ${viewer.id}`;
}
