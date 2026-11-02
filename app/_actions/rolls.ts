"use server";

import { CATEGORIES, PRICE_RANGES, SITUATIONS } from "../menus";
import type { HistoryEntry } from "../account";
import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";

/** 룰렛 결과 하나를 지금 로그인한 회원의 기록으로 저장한다. 시간은 서버 시간을 쓴다. */
export async function recordRoll(entry: Omit<HistoryEntry, "at">) {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return;

  // 서버 액션은 누구나 직접 호출할 수 있으므로 값을 다시 검사한다.
  const valid =
    typeof entry.name === "string" &&
    entry.name.length > 0 &&
    entry.name.length <= 50 &&
    (entry.category === null || CATEGORIES.includes(entry.category)) &&
    Number.isInteger(entry.price) &&
    entry.price >= 0 &&
    entry.price <= 1_000_000 &&
    SITUATIONS.some((s) => s.id === entry.situation) &&
    PRICE_RANGES.some((r) => r.id === entry.range) &&
    typeof entry.starve === "boolean";
  if (!valid) return;

  const sql = await db();
  await sql`
    insert into rolls (user_id, name, category, price, situation, price_range, starve)
    values (${viewer.id}, ${entry.name}, ${entry.category}, ${entry.price}, ${entry.situation}, ${entry.range}, ${entry.starve})`;
}

export async function clearMyRolls() {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return;
  const sql = await db();
  await sql`delete from rolls where user_id = ${viewer.id}`;
}
