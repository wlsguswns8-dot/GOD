import "server-only";
import { headers } from "next/headers";
import type { Tx } from "./missions";

/**
 * 로그인 시도 제한. 비밀번호를 계속 대입하는 공격을 막는다.
 * 같은 아이디로 10분 안에 5번 틀리면, 같은 IP 에서 10분 안에 20번 틀리면 잠시 막는다.
 */
/** 막는 시간(분). 아래 쿼리의 interval 과 같이 바꾼다. */
const WINDOW_MINUTES = 10;
const MAX_PER_ACCOUNT = 5;
const MAX_PER_IP = 20;

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** 이 아이디 또는 IP 가 지금 막혀 있는지 */
export async function isLocked(sql: Tx, account: string, ip: string) {
  const [row] = await sql<{ account: number; ip: number }[]>`
    select
      count(*) filter (where key = ${`account:${account}`})::int as account,
      count(*) filter (where key = ${`ip:${ip}`})::int as ip
    from login_failures
    where key in (${`account:${account}`}, ${`ip:${ip}`})
      and at > now() - interval '10 minutes'`;
  return row.account >= MAX_PER_ACCOUNT || row.ip >= MAX_PER_IP;
}

/** 틀린 시도를 남긴다. 하루 지난 기록은 함께 지운다. */
export async function recordFailure(sql: Tx, account: string, ip: string) {
  await sql`insert into login_failures (key) values (${`account:${account}`}), (${`ip:${ip}`})`;
  await sql`delete from login_failures where at < now() - interval '1 day'`;
}

/** 로그인에 성공하면 그 아이디의 틀린 기록을 지운다. */
export async function clearFailures(sql: Tx, account: string) {
  await sql`delete from login_failures where key = ${`account:${account}`}`;
}

export const LOCK_MINUTES = WINDOW_MINUTES;

/**
 * 회원가입 횟수 제한. 봇이 계정을 대량으로 만들지 못하게 같은 IP 에서 한 시간에 이만큼만 받는다.
 * 기록은 로그인 실패와 같은 표에 'signup:IP' 키로 남긴다(하루 지나면 recordFailure 가 함께 지운다).
 */
const MAX_SIGNUPS_PER_HOUR = 5;

export async function signupBlocked(sql: Tx, ip: string) {
  const [row] = await sql<{ n: number }[]>`
    select count(*)::int as n from login_failures
    where key = ${`signup:${ip}`} and at > now() - interval '1 hour'`;
  return row.n >= MAX_SIGNUPS_PER_HOUR;
}

export async function recordSignup(sql: Tx, ip: string) {
  await sql`insert into login_failures (key) values (${`signup:${ip}`})`;
}

/** 문의 횟수 제한. 같은 IP 에서 한 시간에 이만큼만 받아 도배를 막는다. 기록은 'inquiry:IP' 키로 남긴다. */
const MAX_INQUIRIES_PER_HOUR = 5;

export async function inquiryBlocked(sql: Tx, ip: string) {
  const [row] = await sql<{ n: number }[]>`
    select count(*)::int as n from login_failures
    where key = ${`inquiry:${ip}`} and at > now() - interval '1 hour'`;
  return row.n >= MAX_INQUIRIES_PER_HOUR;
}

export async function recordInquiry(sql: Tx, ip: string) {
  await sql`insert into login_failures (key) values (${`inquiry:${ip}`})`;
}
