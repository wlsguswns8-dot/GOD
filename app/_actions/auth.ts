"use server";

import { redirect } from "next/navigation";
import {
  ADMIN_USERNAME,
  nicknameError,
  normalizeNickname,
  normalizeUsername,
  passwordError,
  usernameError,
  type ActionResult,
} from "../account";
import { db, isUniqueViolation } from "../_lib/db";
import { hashPassword, verifyPassword } from "../_lib/password";
import { createSession, destroySession } from "../_lib/session";
import { serverT } from "../_lib/lang";
import type { MessageKey } from "../i18n";

// 관리자 비밀번호는 원문 대신 해시만 코드에 둔다.
const ADMIN_PASSWORD_HASH =
  "scrypt$2457954a7d20e2dc675c911845116c45$2ae4fb3926cb181f0073ab90106fe38f9da84e9d5f7c1cb7d1e2565f01e208a7ffa867c42b9d433b01d29b71f0e669ff91bb3c3f328913cb998af792845a11af";

// 안내 문구는 사용자가 고른 언어로 돌려준다.
async function fail(key: MessageKey): Promise<ActionResult> {
  return { ok: false, message: await serverT(key) };
}

async function pass(key: MessageKey): Promise<ActionResult> {
  return { ok: true, message: await serverT(key) };
}

function field(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}

export async function checkUsername(raw: string): Promise<ActionResult> {
  const username = normalizeUsername(raw);
  const error = usernameError(username);
  if (error) return fail(error);
  try {
    const sql = await db();
    const [row] = await sql`select 1 from users where username = ${username}`;
    return row ? fail("err.usernameTaken") : pass("ok.username");
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
}

export async function checkNickname(raw: string): Promise<ActionResult> {
  const nickname = normalizeNickname(raw);
  const error = nicknameError(nickname);
  if (error) return fail(error);
  try {
    const sql = await db();
    const [row] = await sql`select 1 from users where lower(nickname) = lower(${nickname})`;
    return row ? fail("err.nicknameTaken") : pass("ok.nickname");
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
}

export async function signup(formData: FormData): Promise<ActionResult> {
  const username = normalizeUsername(field(formData, "username"));
  const nickname = normalizeNickname(field(formData, "nickname"));
  const password = field(formData, "password");
  const error = usernameError(username) ?? nicknameError(nickname) ?? passwordError(password);
  if (error) return fail(error);

  try {
    const sql = await db();
    await sql`
      insert into users (username, nickname, password_hash)
      values (${username}, ${nickname}, ${await hashPassword(password)})`;
    return { ok: true };
  } catch (e) {
    // 중복확인 뒤 그 사이에 다른 사람이 같은 값으로 가입한 경우
    if (isUniqueViolation(e)) return fail("err.race");
    console.error(e);
    return fail("err.server");
  }
}

export async function login(formData: FormData): Promise<ActionResult> {
  const username = normalizeUsername(field(formData, "username"));
  const password = field(formData, "password");
  if (!username || !password) return fail("err.login");

  try {
    const sql = await db();
    const [user] = await sql<{ id: number; password_hash: string }[]>`
      select id, password_hash from users where username = ${username}`;
    if (!user || !(await verifyPassword(password, user.password_hash))) return fail("err.login");

    await sql`update users set last_login_at = now() where id = ${user.id}`;
    await sql`insert into login_logs (user_id, username, action) values (${user.id}, ${username}, 'login')`;
    await createSession({ userId: user.id });
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
  redirect("/");
}

export async function adminLogin(formData: FormData): Promise<ActionResult> {
  const username = field(formData, "username").trim();
  const password = field(formData, "password");
  if (username !== ADMIN_USERNAME || !(await verifyPassword(password, ADMIN_PASSWORD_HASH))) {
    return fail("err.adminLogin");
  }

  try {
    const sql = await db();
    await sql`insert into login_logs (user_id, username, action) values (null, ${ADMIN_USERNAME}, 'login')`;
    await createSession({ admin: true });
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
  redirect("/admin");
}

export async function logout() {
  try {
    const viewer = await destroySession();
    if (viewer) {
      const sql = await db();
      const [userId, username] = viewer.kind === "user" ? [viewer.id, viewer.username] : [null, ADMIN_USERNAME];
      await sql`insert into login_logs (user_id, username, action) values (${userId}, ${username}, 'logout')`;
    }
  } catch (e) {
    console.error(e);
  }
  redirect("/");
}
