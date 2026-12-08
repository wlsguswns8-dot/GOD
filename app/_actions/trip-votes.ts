"use server";

import { createHash } from "node:crypto";
import { db } from "../_lib/db";
import { clientIp } from "../_lib/login-guard";
import { decodePlan, encodePlan } from "../trip";

/** 일정 한 칸의 투표. mine 은 지금 브라우저가 누른 값(없으면 0)이다. */
export type SlotVotes = { up: number; down: number; mine: -1 | 0 | 1 };

/** 한 IP 가 한 시간에 누를 수 있는 투표 수. 자동으로 표를 쌓는 것을 막는다. */
const VOTES_PER_HOUR = 200;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

function voterHash(token: unknown) {
  return typeof token === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(token) ? sha(`voter:${token}`) : null;
}

/** 같은 일정이면 링크 모양이 조금 달라도 같은 표를 보도록, 일정으로 되돌렸다가 다시 만든 문자열로 센다. */
function planKey(code: unknown) {
  const plan = typeof code === "string" && code.length <= 8000 ? decodePlan(code) : null;
  return plan ? { plan, hash: sha(encodePlan(plan)) } : null;
}

async function readVotes(planHash: string, slots: number, voter: string | null): Promise<SlotVotes[]> {
  const sql = await db();
  const rows = await sql<{ slot: number; up: number; down: number; mine: number | null }[]>`
    select slot,
      count(*) filter (where value = 1)::int as up,
      count(*) filter (where value = -1)::int as down,
      max(value) filter (where voter_hash = ${voter ?? ""})::int as mine
    from trip_votes
    where plan_hash = ${planHash}
    group by slot`;
  const out: SlotVotes[] = Array.from({ length: slots }, () => ({ up: 0, down: 0, mine: 0 }));
  for (const r of rows) {
    if (r.slot < 0 || r.slot >= slots) continue;
    out[r.slot] = { up: r.up, down: r.down, mine: r.mine === 1 ? 1 : r.mine === -1 ? -1 : 0 };
  }
  return out;
}

/** 공유 일정의 칸별 투표를 읽는다. */
export async function loadTripVotes(code: string, token: string): Promise<SlotVotes[] | null> {
  const key = planKey(code);
  if (!key) return null;
  try {
    return await readVotes(key.hash, key.plan.slots.length, voterHash(token));
  } catch (e) {
    console.error("여행 투표 읽기 실패", e);
    return null;
  }
}

/** 칸 하나에 👍(1)·👎(-1)을 누르거나 0 으로 취소한다. 같은 브라우저는 칸마다 한 표다. */
export async function voteTripSlot(
  code: string,
  slot: number,
  value: number,
  token: string,
): Promise<{ ok: true; votes: SlotVotes[] } | { ok: false }> {
  const key = planKey(code);
  const voter = voterHash(token);
  if (!key || !voter || !Number.isInteger(slot) || slot < 0 || slot >= key.plan.slots.length) return { ok: false };
  if (value !== 1 && value !== -1 && value !== 0) return { ok: false };

  try {
    const sql = await db();
    const ip = await clientIp();
    const [count] = await sql<{ n: number }[]>`
      select count(*)::int as n from login_failures
      where key = ${`vote:${ip}`} and at > now() - interval '1 hour'`;
    if (count.n >= VOTES_PER_HOUR) return { ok: false };

    if (value === 0) {
      await sql`delete from trip_votes where plan_hash = ${key.hash} and slot = ${slot} and voter_hash = ${voter}`;
    } else {
      await sql`
        insert into trip_votes (plan_hash, slot, voter_hash, value)
        values (${key.hash}, ${slot}, ${voter}, ${value})
        on conflict (plan_hash, slot, voter_hash) do update set value = excluded.value, created_at = now()`;
    }
    // 횟수 제한 기록은 로그인 실패 표에 'vote:IP' 로 남기고, 하루 지난 것은 지운다.
    await sql`insert into login_failures (key) values (${`vote:${ip}`})`;
    await sql`delete from login_failures where key like 'vote:%' and at < now() - interval '1 day'`;

    return { ok: true, votes: await readVotes(key.hash, key.plan.slots.length, voter) };
  } catch (e) {
    console.error("여행 투표 저장 실패", e);
    return { ok: false };
  }
}
