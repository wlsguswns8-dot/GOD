import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

const COOKIE = "dinner_session";
const SESSION_DAYS = 7;

export type Viewer =
  | { kind: "user"; id: number; username: string; nickname: string }
  | { kind: "admin" };

// 쿠키에는 무작위 토큰을, DB에는 그 해시만 둔다. DB가 새어도 쿠키를 만들어낼 수 없다.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** 로그인 세션을 만들고 쿠키를 심는다. 서버 액션 안에서만 부른다. */
export async function createSession(target: { userId: number } | { admin: true }) {
  const sql = await db();
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  const userId = "userId" in target ? target.userId : null;
  // 만료된 세션이 표에 계속 쌓이지 않게 로그인할 때마다 함께 지운다.
  await sql`delete from sessions where expires_at < now()`;
  await sql`
    insert into sessions (token_hash, user_id, is_admin, expires_at)
    values (${hashToken(token)}, ${userId}, ${!("userId" in target)}, ${expires})`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

/** 지금 세션을 지운다. 지우기 전의 사용자를 돌려준다. */
export async function destroySession(): Promise<Viewer | null> {
  const viewer = await getViewer();
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    const sql = await db();
    await sql`delete from sessions where token_hash = ${hashToken(token)}`;
  }
  store.delete(COOKIE);
  return viewer;
}

/** 쿠키로 지금 로그인한 사람을 찾는다. 한 번의 요청 안에서는 결과를 재사용한다. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const sql = await db();
    const [row] = await sql<{ is_admin: boolean; id: number | null; username: string | null; nickname: string | null }[]>`
      select s.is_admin, u.id, u.username, u.nickname
      from sessions s left join users u on u.id = s.user_id
      where s.token_hash = ${hashToken(token)} and s.expires_at > now()`;
    if (!row) return null;
    if (row.is_admin) return { kind: "admin" };
    if (row.id === null || !row.username || !row.nickname) return null;
    return { kind: "user", id: row.id, username: row.username, nickname: row.nickname };
  } catch (e) {
    console.error("세션 확인 실패", e);
    return null;
  }
});
