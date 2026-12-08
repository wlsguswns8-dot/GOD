import "server-only";
import { db } from "./db";

/** 회원 한 명이 저장할 수 있는 여행 수 */
export const MAX_TRIPS = 20;

/** 저장한 여행. code 는 공유 주소와 같은 형식의 일정 문자열이다. */
export type SavedTrip = { id: number; code: string; updatedAt: number };

export async function listTrips(userId: number): Promise<SavedTrip[]> {
  const sql = await db();
  const rows = await sql<{ id: number; code: string; updated_at: Date }[]>`
    select id, code, updated_at from trips where user_id = ${userId}
    order by updated_at desc limit ${MAX_TRIPS}`;
  return rows.map((r) => ({ id: r.id, code: r.code, updatedAt: r.updated_at.getTime() }));
}
