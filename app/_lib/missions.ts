import "server-only";
import type postgres from "postgres";
import type { Mission } from "../board";

export type Tx = postgres.Sql | postgres.TransactionSql;

type Row = { id: number; source: Mission["source"]; menu_name: string; region: string | null };

/** 회원의 인증 대기 음식. 없으면 null. */
export async function loadPendingMission(sql: Tx, userId: number): Promise<Mission | null> {
  const [row] = await sql<Row[]>`
    select id, source, menu_name, region from missions
    where user_id = ${userId} and status = 'pending'`;
  return row ? { id: row.id, source: row.source, menuName: row.menu_name, region: row.region } : null;
}
