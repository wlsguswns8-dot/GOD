import "server-only";
import type postgres from "postgres";
import type { Wallet } from "../account";

type Tx = postgres.Sql | postgres.TransactionSql;
type Row = { day: string; free_used: number; paid_used: number; charges: number; credits: number; bonus: number };

/** 한국시간 기준 오늘 날짜 (YYYY-MM-DD). 서버가 UTC로 돌아도 자정 초기화가 한국 기준이 되게 한다. */
export function todayKst() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}

/**
 * 회원의 오늘 지갑을 읽는다. 없으면 만들고, 날짜가 지났으면 횟수만 0으로 되돌린다(크래딧은 유지).
 * lock 이 true면 트랜잭션이 끝날 때까지 이 행을 잠가 동시에 두 번 차감되지 않게 한다.
 */
export async function loadWallet(sql: Tx, userId: number, lock = false): Promise<Wallet> {
  const today = todayKst();
  await sql`insert into wallets (user_id, day) values (${userId}, ${today}) on conflict (user_id) do nothing`;
  const [row] = lock
    ? await sql<
        Row[]
      >`select day::text, free_used, paid_used, charges, credits, bonus from wallets where user_id = ${userId} for update`
    : await sql<
        Row[]
      >`select day::text, free_used, paid_used, charges, credits, bonus from wallets where user_id = ${userId}`;

  if (row.day !== today) {
    await sql`update wallets set day = ${today}, free_used = 0, paid_used = 0, charges = 0 where user_id = ${userId}`;
    return { freeUsed: 0, paidUsed: 0, charges: 0, credits: row.credits, bonus: row.bonus };
  }
  return {
    freeUsed: row.free_used,
    paidUsed: row.paid_used,
    charges: row.charges,
    credits: row.credits,
    bonus: row.bonus,
  };
}

export async function saveWallet(sql: Tx, userId: number, w: Wallet) {
  await sql`
    update wallets
    set free_used = ${w.freeUsed}, paid_used = ${w.paidUsed}, charges = ${w.charges}, credits = ${w.credits},
        bonus = ${w.bonus}
    where user_id = ${userId}`;
}
