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

// 관리자 비밀번호는 원문 대신 해시만 코드에 둔다.
const ADMIN_PASSWORD_HASH =
  "scrypt$2457954a7d20e2dc675c911845116c45$2ae4fb3926cb181f0073ab90106fe38f9da84e9d5f7c1cb7d1e2565f01e208a7ffa867c42b9d433b01d29b71f0e669ff91bb3c3f328913cb998af792845a11af";

const SERVER_ERROR: ActionResult = { ok: false, message: "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요." };

function field(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}

export async function checkUsername(raw: string): Promise<ActionResult> {
  const username = normalizeUsername(raw);
  const error = usernameError(username);
  if (error) return { ok: false, message: error };
  try {
    const sql = await db();
    const [row] = await sql`select 1 from users where username = ${username}`;
    return row ? { ok: false, message: "이미 사용 중인 아이디예요." } : { ok: true, message: "사용할 수 있는 아이디예요." };
  } catch (e) {
    console.error(e);
    return SERVER_ERROR;
  }
}

export async function checkNickname(raw: string): Promise<ActionResult> {
  const nickname = normalizeNickname(raw);
  const error = nicknameError(nickname);
  if (error) return { ok: false, message: error };
  try {
    const sql = await db();
    const [row] = await sql`select 1 from users where lower(nickname) = lower(${nickname})`;
    return row ? { ok: false, message: "이미 사용 중인 닉네임이에요." } : { ok: true, message: "사용할 수 있는 닉네임이에요." };
  } catch (e) {
    console.error(e);
    return SERVER_ERROR;
  }
}

export async function signup(formData: FormData): Promise<ActionResult> {
  const username = normalizeUsername(field(formData, "username"));
  const nickname = normalizeNickname(field(formData, "nickname"));
  const password = field(formData, "password");
  const error = usernameError(username) ?? nicknameError(nickname) ?? passwordError(password);
  if (error) return { ok: false, message: error };

  try {
    const sql = await db();
    await sql`
      insert into users (username, nickname, password_hash)
      values (${username}, ${nickname}, ${await hashPassword(password)})`;
    return { ok: true };
  } catch (e) {
    // 중복확인 뒤 그 사이에 다른 사람이 같은 값으로 가입한 경우
    if (isUniqueViolation(e)) return { ok: false, message: "그 사이에 누군가 같은 아이디나 닉네임을 가져갔어요. 다시 확인해 주세요." };
    console.error(e);
    return SERVER_ERROR;
  }
}

export async function login(formData: FormData): Promise<ActionResult> {
  const username = normalizeUsername(field(formData, "username"));
  const password = field(formData, "password");
  const wrong: ActionResult = { ok: false, message: "아이디 또는 비밀번호가 맞지 않아요." };
  if (!username || !password) return wrong;

  try {
    const sql = await db();
    const [user] = await sql<{ id: number; password_hash: string }[]>`
      select id, password_hash from users where username = ${username}`;
    if (!user || !(await verifyPassword(password, user.password_hash))) return wrong;

    await sql`update users set last_login_at = now() where id = ${user.id}`;
    await sql`insert into login_logs (user_id, username, action) values (${user.id}, ${username}, 'login')`;
    await createSession({ userId: user.id });
  } catch (e) {
    console.error(e);
    return SERVER_ERROR;
  }
  redirect("/");
}

export async function adminLogin(formData: FormData): Promise<ActionResult> {
  const username = field(formData, "username").trim();
  const password = field(formData, "password");
  if (username !== ADMIN_USERNAME || !(await verifyPassword(password, ADMIN_PASSWORD_HASH))) {
    return { ok: false, message: "관리자 아이디 또는 비밀번호가 맞지 않아요." };
  }

  try {
    const sql = await db();
    await sql`insert into login_logs (user_id, username, action) values (null, ${ADMIN_USERNAME}, 'login')`;
    await createSession({ admin: true });
  } catch (e) {
    console.error(e);
    return SERVER_ERROR;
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
