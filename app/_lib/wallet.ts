import "server-only";
import type postgres from "postgres";
import type { Wallet } from "../account";

type Tx = postgres.Sql | postgres.TransactionSql;
type Row = { day: string; free_used: number; bonus: number };

/** 한국시간 기준 오늘 날짜 (YYYY-MM-DD). 서버가 UTC로 돌아도 자정 초기화가 한국 기준이 되게 한다. */
export function todayKst() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}

/**
 * 회원의 오늘 지갑을 읽는다. 없으면 만들고, 날짜가 지났으면 무료 횟수만 0으로 되돌린다(인증 보너스는 유지).
 * lock 이 true면 트랜잭션이 끝날 때까지 이 행을 잠가 동시에 두 번 차감되지 않게 한다.
 */
export async function loadWallet(sql: Tx, userId: number, lock = false): Promise<Wallet> {
  const today = todayKst();
  await sql`insert into wallets (user_id, day) values (${userId}, ${today}) on conflict (user_id) do nothing`;
  const [row] = lock
    ? await sql<
        Row[]
      >`select day::text, free_used, bonus from wallets where user_id = ${userId} for update`
    : await sql<
        Row[]
      >`select day::text, free_used, bonus from wallets where user_id = ${userId}`;

  if (row.day !== today) {
    await sql`update wallets set day = ${today}, free_used = 0 where user_id = ${userId}`;
    return { freeUsed: 0, bonus: row.bonus };
  }
  return { freeUsed: row.free_used, bonus: row.bonus };
}

export async function saveWallet(sql: Tx, userId: number, w: Wallet) {
  await sql`
    update wallets
    set free_used = ${w.freeUsed}, bonus = ${w.bonus}
    where user_id = ${userId}`;
}
