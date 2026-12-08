"use server";

import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";
import { getLang } from "../_lib/lang";
import { MAX_TRIPS, listTrips, type SavedTrip } from "../_lib/trips";
import { decodePlan, encodePlan } from "../trip";
import { tx } from "../trip-text";

export type TripResult = { ok: true; id: number; trips: SavedTrip[] } | { ok: false; message: string };

/** 여행 일정을 저장한다. id 가 있으면 내 여행 중 그 여행을 고친다. */
export async function saveTrip(code: string, id: number | null): Promise<TripResult> {
  const lang = await getLang();
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return { ok: false, message: tx(lang, "saveLogin") };
  // 브라우저가 보낸 값은 믿지 않고 한 번 풀어서 검사한 뒤 다시 만든다.
  const plan = typeof code === "string" ? decodePlan(code) : null;
  if (!plan) return { ok: false, message: tx(lang, "badLink") };
  const clean = encodePlan(plan);

  try {
    const sql = await db();
    let savedId: number | null = null;
    if (typeof id === "number" && Number.isInteger(id)) {
      const [row] = await sql<{ id: number }[]>`
        update trips set code = ${clean}, updated_at = now()
        where id = ${id} and user_id = ${viewer.id} returning id`;
      savedId = row?.id ?? null;
    }
    if (savedId === null) {
      const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from trips where user_id = ${viewer.id}`;
      if (n >= MAX_TRIPS) return { ok: false, message: tx(lang, "tooMany", { n: MAX_TRIPS }) };
      const [row] = await sql<{ id: number }[]>`
        insert into trips (user_id, code) values (${viewer.id}, ${clean}) returning id`;
      savedId = row.id;
    }
    return { ok: true, id: savedId, trips: await listTrips(viewer.id) };
  } catch (e) {
    console.error(e);
    return { ok: false, message: tx(lang, "err") };
  }
}

/** 내 여행을 지운다. 실패하면 null 을 돌려주고, 화면은 목록을 그대로 둔다. */
export async function deleteTrip(id: number): Promise<SavedTrip[] | null> {
  const viewer = await getViewer();
  if (viewer?.kind !== "user" || !Number.isInteger(id)) return null;
  try {
    const sql = await db();
    await sql`delete from trips where id = ${id} and user_id = ${viewer.id}`;
    return await listTrips(viewer.id);
  } catch (e) {
    console.error(e);
    return null;
  }
}
