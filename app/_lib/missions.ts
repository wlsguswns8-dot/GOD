import "server-only";
import type postgres from "postgres";
import type { Mission } from "../board";
import { DOPAMINE_DAILY } from "../regions";

export type Tx = postgres.Sql | postgres.TransactionSql;

type Row = { id: number; source: Mission["source"]; menu_name: string; region: string | null };

/** 회원의 인증 대기 음식. 없으면 null. */
export async function loadPendingMission(sql: Tx, userId: number): Promise<Mission | null> {
  const [row] = await sql<Row[]>`
    select id, source, menu_name, region from missions
    where user_id = ${userId} and status = 'pending'`;
  return row ? { id: row.id, source: row.source, menuName: row.menu_name, region: row.region } : null;
}

/** 오늘(한국 시간) 돌린 랜덤 맛 여행 횟수. 오늘의 도파민(daily)은 세지 않는다. */
export async function countDopamineToday(sql: Tx, userId: number): Promise<number> {
  const [row] = await sql<{ n: number }[]>`
    select count(*)::int as n from missions
    where user_id = ${userId} and source = 'dopamine' and not daily
      and (created_at at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date`;
  return row?.n ?? 0;
}

/** 회원의 오늘 남은 랜덤 맛 여행 횟수 */
export async function dopamineLeft(sql: Tx, userId: number) {
  return Math.max(0, DOPAMINE_DAILY - (await countDopamineToday(sql, userId)));
}
