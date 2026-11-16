import "server-only";
import { createHash } from "node:crypto";
import { db } from "./db";

/** 재설정 링크 토큰은 해시만 DB 에 둔다. DB 가 새어도 링크를 만들어낼 수 없다. */
export function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** 재설정 링크가 아직 쓸 수 있는지 확인한다. 재설정 화면을 그릴 때 쓴다. */
export async function isResetTokenValid(token: string) {
  if (!token) return false;
  const sql = await db();
  const [row] = await sql`
    select 1 from password_resets
    where token_hash = ${hashResetToken(token)} and used_at is null and expires_at > now()`;
  return Boolean(row);
}
